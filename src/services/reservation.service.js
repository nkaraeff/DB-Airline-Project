const pool = require("../db/pool");

function httpError(status, message, code) {
  const e = new Error(message);
  e.status = status;
  e.code = code;
  return e;
}

/**
 * Reserve seat transaction
 * @param {Object} input
 * @param {string} input.flight_number
 * @param {number} input.leg_number
 * @param {string} input.flight_date  - 'YYYY-MM-DD'
 * @param {number} input.seat_number
 * @param {string} input.customer_name
 * @param {string} input.customer_phone
 */
async function reserveSeatTx(input) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // (Optional) daha sərt davranış üçün:
    // await conn.query("SET TRANSACTION ISOLATION LEVEL READ COMMITTED");

    // 1) Customer upsert (normalize + inquiry üçün)
    // phone UNIQUE olduğuna görə safe upsert
    await conn.query(
      `INSERT INTO CUSTOMER (name, phone)
       VALUES (?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      [input.customer_name, input.customer_phone]
    );

    const [[customerRow]] = await conn.query(
      `SELECT customer_id FROM CUSTOMER WHERE phone = ?`,
      [input.customer_phone]
    );
    if (!customerRow) throw httpError(400, "Customer not found after upsert", "CUSTOMER_ERROR");
    const customer_id = customerRow.customer_id;

    // 2) Lock LEG_INSTANCE row to prevent race conditions
    const [legRows] = await conn.query(
      `SELECT number_of_available_seats
       FROM LEG_INSTANCE
       WHERE flight_number = ?
         AND leg_number = ?
         AND flight_date = ?
       FOR UPDATE`,
      [input.flight_number, input.leg_number, input.flight_date]
    );

    if (legRows.length === 0) {
      throw httpError(404, "Leg instance not found (flight/leg/date)", "LEG_INSTANCE_NOT_FOUND");
    }

    const available = legRows[0].number_of_available_seats;
    if (available <= 0) {
      throw httpError(409, "No seats available", "NO_SEATS");
    }

    // 3) Seat already booked check 
    const [seatRows] = await conn.query(
      `SELECT 1
       FROM SEAT_RESERVATION
       WHERE flight_number = ?
         AND leg_number = ?
         AND flight_date = ?
         AND seat_number = ?
       LIMIT 1`,
      [input.flight_number, input.leg_number, input.flight_date, input.seat_number]
    );

    if (seatRows.length > 0) {
      throw httpError(409, "Seat already booked", "SEAT_TAKEN");
    }

    // 4) Insert reservation
    let reservation_id;
    try {
      const [ins] = await conn.query(
        `INSERT INTO SEAT_RESERVATION
         (flight_number, leg_number, flight_date, seat_number, customer_id)
         VALUES (?, ?, ?, ?, ?)`,
        [input.flight_number, input.leg_number, input.flight_date, input.seat_number, customer_id]
      );
      reservation_id = ins.insertId;
    } catch (err) {
      // UNIQUE constraint 
      if (err && err.code === "ER_DUP_ENTRY") {
        throw httpError(409, "Seat already booked (duplicate)", "SEAT_TAKEN_DUP");
      }
      throw err;
    }

    // 5) Decrement available seats
    const [upd] = await conn.query(
      `UPDATE LEG_INSTANCE
       SET number_of_available_seats = number_of_available_seats - 1
       WHERE flight_number = ?
         AND leg_number = ?
         AND flight_date = ?`,
      [input.flight_number, input.leg_number, input.flight_date]
    );

    if (upd.affectedRows !== 1) {
      throw httpError(500, "Failed to update available seats", "SEAT_UPDATE_FAILED");
    }

    await conn.commit();

    return { reservation_id, customer_id };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

async function cancelReservationTx(reservation_id) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1) Reservation data find + lock  (FOR UPDATE)
    const [rows] = await conn.query(
      `SELECT reservation_id, flight_number, leg_number, flight_date
       FROM SEAT_RESERVATION
       WHERE reservation_id = ?
       FOR UPDATE`,
      [reservation_id]
    );

    if (rows.length === 0) {
      throw httpError(404, "Reservation not found", "RES_NOT_FOUND");
    }

    const r = rows[0];

    // 2) Delete reservation
    const [del] = await conn.query(
      `DELETE FROM SEAT_RESERVATION WHERE reservation_id = ?`,
      [reservation_id]
    );
    if (del.affectedRows !== 1) {
      throw httpError(500, "Failed to delete reservation", "RES_DELETE_FAILED");
    }

    // 3) Seat +1 (LEG_INSTANCE row update)
    const [upd] = await conn.query(
      `UPDATE LEG_INSTANCE
       SET number_of_available_seats = number_of_available_seats + 1
       WHERE flight_number = ?
         AND leg_number = ?
         AND flight_date = ?`,
      [r.flight_number, r.leg_number, r.flight_date]
    );

    if (upd.affectedRows !== 1) {
      throw httpError(500, "Failed to restore available seats", "SEAT_RESTORE_FAILED");
    }

    await conn.commit();
    return { ok: true };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}

module.exports = { reserveSeatTx, cancelReservationTx };
