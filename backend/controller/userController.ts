import type { Request, Response } from "express";
import pool from "../db/db";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export const getStores = async (req: Request, res: Response) => {
  try {
    const { name, address } = req.query;

    let query = `
      SELECT s.id, s.name, s.address, 
      COALESCE(AVG(r.rating),0) AS average_rating,
      ur.rating AS user_rating
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      LEFT JOIN ratings ur ON ur.store_id = s.id AND ur.user_id = $1
      WHERE 1=1
    `;
    const params: any[] = [req.user!.id];
    let idx = 2;

    if (name) {
      query += ` AND s.name ILIKE $${idx++}`;
      params.push(`%${name}%`);
    }
    if (address) {
      query += ` AND s.address ILIKE $${idx++}`;
      params.push(`%${address}%`);
    }

    query += " GROUP BY s.id, ur.rating ORDER BY s.name";

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const submitRating = async (req: Request, res: Response) => {
  try {
    const { storeId, rating } = req.body;

    if (!storeId || !rating || rating < 1 || rating > 5) {
      return res.status(400).json({ msg: "Invalid store or rating" });
    }

    await pool.query(
      `
      INSERT INTO ratings (user_id, store_id, rating)
      VALUES ($1, $2, $3)
      ON CONFLICT (user_id, store_id)
      DO UPDATE SET rating = $3
      `,
      [req.user!.id, storeId, rating]
    );

    res.json({ msg: "Rating submitted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const updatePassword = async (req: Request, res: Response) => {
  try {
    const { oldPassword, newPassword } = req.body;

    if (!oldPassword || !newPassword) {
      return res.status(400).json({ msg: "Both old and new passwords required" });
    }

    const userRes = await pool.query("SELECT * FROM users WHERE id=$1", [req.user!.id]);
    const user = userRes.rows[0];

    const isMatch = await bcrypt.compare(oldPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ msg: "Old password is incorrect" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, SALT_ROUNDS);

    await pool.query("UPDATE users SET password=$1 WHERE id=$2", [hashedPassword, req.user!.id]);

    res.json({ msg: "Password updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};
