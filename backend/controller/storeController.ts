import type { Request, Response } from "express";
import pool from "../db/db";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export const getOwnerDashboard = async (req: Request, res: Response) => {
  try {
    const storeRes = await pool.query(
      "SELECT * FROM stores WHERE owner_id = $1",
      [req.user!.id]
    );

    if (storeRes.rows.length === 0) {
      return res.status(404).json({ msg: "No store found for this owner" });
    }

    const store = storeRes.rows[0];

    const ratingsRes = await pool.query(
      `
      SELECT u.id AS user_id, u.name AS user_name, r.rating
      FROM ratings r
      JOIN users u ON u.id = r.user_id
      WHERE r.store_id = $1
      `,
      [store.id]
    );

    const avgRating =
      ratingsRes.rows.length > 0
        ? ratingsRes.rows.reduce((sum, r) => sum + r.rating, 0) / ratingsRes.rows.length
        : 0;

    res.json({
      store: {
        id: store.id,
        name: store.name,
        address: store.address,
      },
      averageRating: avgRating.toFixed(2),
      ratings: ratingsRes.rows,
    });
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
