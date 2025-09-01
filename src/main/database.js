const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

class Database {
  constructor() {
    const dataDir = path.join(__dirname, 'data');
    const dbPath = path.join(dataDir, 'promptcraft.db');
    
    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    
    this.db = new sqlite3.Database(dbPath);
    this.initializeTables();
  }

  initializeTables() {
    const tables = [
      `CREATE TABLE IF NOT EXISTS projects (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        description TEXT,
        status TEXT DEFAULT 'draft',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )`,
      
      `CREATE TABLE IF NOT EXISTS ideas (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        raw_text TEXT NOT NULL,
        refined_text TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id)
      )`,
      
      `CREATE TABLE IF NOT EXISTS mockups (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        image_path TEXT,
        template_id TEXT,
        layout_style TEXT,
        ui_elements TEXT,
        color_scheme TEXT,
        description TEXT,
        selected BOOLEAN DEFAULT FALSE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id)
      )`,
      
      `CREATE TABLE IF NOT EXISTS tools (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        name TEXT NOT NULL,
        category TEXT,
        source TEXT DEFAULT 'web',
        confidence_score REAL DEFAULT 0.0,
        recommended BOOLEAN DEFAULT FALSE,
        selected BOOLEAN DEFAULT FALSE,
        notes TEXT,
        FOREIGN KEY (project_id) REFERENCES projects (id)
      )`,
      
      `CREATE TABLE IF NOT EXISTS exports (
        id TEXT PRIMARY KEY,
        project_id TEXT NOT NULL,
        prompt_text TEXT NOT NULL,
        doc_text TEXT NOT NULL,
        version INTEGER DEFAULT 1,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (project_id) REFERENCES projects (id)
      )`
    ];

    tables.forEach(sql => {
      this.db.run(sql, (err) => {
        if (err) console.error('Error creating table:', err);
      });
    });
  }

  // Generic CRUD operations
  async create(table, data) {
    return new Promise((resolve, reject) => {
      const id = data.id || uuidv4();
      const columns = Object.keys(data).join(', ');
      const placeholders = Object.keys(data).map(() => '?').join(', ');
      const values = Object.values(data);
      
      const sql = `INSERT INTO ${table} (id, ${columns}) VALUES (?, ${placeholders})`;
      
      this.db.run(sql, [id, ...values], function(err) {
        if (err) reject(err);
        else resolve({ id, ...data });
      });
    });
  }

  async findById(table, id) {
    return new Promise((resolve, reject) => {
      const sql = `SELECT * FROM ${table} WHERE id = ?`;
      this.db.get(sql, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  async findAll(table, conditions = {}) {
    return new Promise((resolve, reject) => {
      let sql = `SELECT * FROM ${table}`;
      const values = [];
      
      if (Object.keys(conditions).length > 0) {
        const whereClause = Object.keys(conditions)
          .map(key => `${key} = ?`)
          .join(' AND ');
        sql += ` WHERE ${whereClause}`;
        values.push(...Object.values(conditions));
      }
      
      this.db.all(sql, values, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  async update(table, id, data) {
    return new Promise((resolve, reject) => {
      const updates = Object.keys(data)
        .map(key => `${key} = ?`)
        .join(', ');
      const values = [...Object.values(data), id];
      
      const sql = `UPDATE ${table} SET ${updates}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`;
      
      this.db.run(sql, values, function(err) {
        if (err) reject(err);
        else resolve({ id, ...data });
      });
    });
  }

  async delete(table, id) {
    return new Promise((resolve, reject) => {
      const sql = `DELETE FROM ${table} WHERE id = ?`;
      this.db.run(sql, [id], function(err) {
        if (err) reject(err);
        else resolve({ deleted: this.changes });
      });
    });
  }

  // Specialized queries
  async getProjectWithDetails(projectId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          p.*,
          i.raw_text, i.refined_text,
          COUNT(m.id) as mockup_count,
          COUNT(t.id) as tool_count
        FROM projects p
        LEFT JOIN ideas i ON p.id = i.project_id
        LEFT JOIN mockups m ON p.id = m.project_id
        LEFT JOIN tools t ON p.id = t.project_id
        WHERE p.id = ?
        GROUP BY p.id
      `;
      
      this.db.get(sql, [projectId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  async bulkCreate(table, items) {
    const promises = items.map(item => this.create(table, item));
    return Promise.all(promises);
  }

  async updateMany(table, ids, data) {
    const promises = ids.map(id => this.update(table, id, data));
    return Promise.all(promises);
  }
}

module.exports = new Database();
