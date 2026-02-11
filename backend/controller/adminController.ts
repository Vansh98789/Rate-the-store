import type { Request, Response } from "express";
import pool from "../db/db";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

export const getDashboardStats = async (req: Request, res: Response) => {
  try {
    const usersRes = await pool.query("SELECT COUNT(*) FROM users");
    const storesRes = await pool.query("SELECT COUNT(*) FROM stores");
    const ratingsRes = await pool.query("SELECT COUNT(*) FROM ratings");

    res.json({
      totalUsers: parseInt(usersRes.rows[0].count),
      totalStores: parseInt(storesRes.rows[0].count),
      totalRatings: parseInt(ratingsRes.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const addUser = async (req: Request, res: Response) => {
  try {
    const { name, email, password, address, role } = req.body;

    if (!name || !email || !password || !address || !role) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    if (!["admin", "user", "store_owner"].includes(role)) {
      return res.status(400).json({ msg: "Invalid role" });
    }

    const existing = await pool.query("SELECT * FROM users WHERE email=$1", [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ msg: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const result = await pool.query(
      "INSERT INTO users (name,email,password,address,role) VALUES ($1,$2,$3,$4,$5) RETURNING id,name,email,role",
      [name, email, hashedPassword, address, role]
    );

    res.status(201).json({
      msg: "User created successfully",
      user: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    const { name, email, address, role } = req.query;

    let query = "SELECT id,name,email,address,role FROM users WHERE 1=1";
    const params: any[] = [];
    let idx = 1;

    if (name) {
      query += ` AND name ILIKE $${idx++}`;
      params.push(`%${name}%`);
    }
    if (email) {
      query += ` AND email ILIKE $${idx++}`;
      params.push(`%${email}%`);
    }
    if (address) {
      query += ` AND address ILIKE $${idx++}`;
      params.push(`%${address}%`);
    }
    if (role) {
      query += ` AND role=$${idx++}`;
      params.push(role);
    }

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const addStore = async (req: Request, res: Response) => {
  try {
    const { name, email, address, owner_id } = req.body;

    if (!name || !email || !address || !owner_id) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    // Check owner exists
    const owner = await pool.query("SELECT * FROM users WHERE id=$1 AND role='store_owner'", [owner_id]);
    if (owner.rows.length === 0) {
      return res.status(400).json({ msg: "Store owner not found" });
    }

    const result = await pool.query(
      "INSERT INTO stores (name,email,address,owner_id) VALUES ($1,$2,$3,$4) RETURNING id,name,email,address,owner_id",
      [name, email, address, owner_id]
    );

    res.status(201).json({
      msg: "Store created successfully",
      store: result.rows[0],
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};

export const getStores = async (req: Request, res: Response) => {
  try {
    const { name, email, address } = req.query;

    let query = `
      SELECT s.id,s.name,s.email,s.address,s.owner_id, 
      COALESCE(AVG(r.rating),0) as average_rating
      FROM stores s
      LEFT JOIN ratings r ON r.store_id = s.id
      WHERE 1=1
    `;
    const params: any[] = [];
    let idx = 1;

    if (name) {
      query += ` AND s.name ILIKE $${idx++}`;
      params.push(`%${name}%`);
    }
    if (email) {
      query += ` AND s.email ILIKE $${idx++}`;
      params.push(`%${email}%`);
    }
    if (address) {
      query += ` AND s.address ILIKE $${idx++}`;
      params.push(`%${address}%`);
    }

    query += " GROUP BY s.id";

    const result = await pool.query(query, params);

    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Server error" });
  }
};
