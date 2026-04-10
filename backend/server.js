const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const sqlite3 = require("sqlite3").verbose();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());

// Initialize SQLite database
const db = new sqlite3.Database("./student_companion.db", (err) => {
  if (err) {
    console.error("Error opening database:", err.message);
  } else {
    console.log("Connected to SQLite database.");
    initTables();
  }
});

// Initialize tables
function initTables() {
  const tables = [
    `CREATE TABLE IF NOT EXISTS tasks (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      completed INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS subjects (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      totalClasses INTEGER DEFAULT 0,
      attendedClasses INTEGER DEFAULT 0
    )`,
    `CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS schedule (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      day TEXT NOT NULL,
      subject TEXT NOT NULL,
      startTime TEXT NOT NULL,
      endTime TEXT NOT NULL,
      location TEXT
    )`,
    `CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      duration INTEGER DEFAULT 0
    )`,
  ];

  tables.forEach((sql) => {
    db.run(sql, (err) => {
      if (err) {
        console.error("Error creating table:", err.message);
      }
    });
  });
}

app.get("/tasks", (req, res) => {
  db.all("SELECT * FROM tasks ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to load tasks" });
    } else {
      res.json(rows);
    }
  });
});

app.post("/tasks", (req, res) => {
  const { title } = req.body;
  if (!title) {
    return res.status(400).json({ message: "Title is required" });
  }
  db.run(
    "INSERT INTO tasks (title, completed) VALUES (?, ?)",
    [title, false],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to create task" });
      } else {
        db.get(
          "SELECT * FROM tasks WHERE id = ?",
          [this.lastID],
          (err, row) => {
            if (err) {
              res
                .status(500)
                .json({ message: "Failed to retrieve created task" });
            } else {
              res.status(201).json(row);
            }
          },
        );
      }
    },
  );
});

app.put("/tasks/:id", (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;

  db.get("SELECT * FROM tasks WHERE id = ?", [id], (err, row) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ message: "Database error" });
    }
    if (!row) {
      return res.status(404).json({ message: "Task not found" });
    }

    const nextTitle = typeof title === "string" ? title : row.title;
    const nextCompleted =
      typeof completed === "boolean" ? (completed ? 1 : 0) : row.completed;

    db.run(
      "UPDATE tasks SET title = ?, completed = ? WHERE id = ?",
      [nextTitle, nextCompleted, id],
      function (err) {
        if (err) {
          console.error(err);
          res.status(500).json({ message: "Failed to update task" });
        } else {
          db.get(
            "SELECT * FROM tasks WHERE id = ?",
            [id],
            (err, updatedRow) => {
              if (err) {
                res
                  .status(500)
                  .json({ message: "Failed to retrieve updated task" });
              } else {
                res.json(updatedRow);
              }
            },
          );
        }
      },
    );
  });
});

app.delete("/tasks/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM tasks WHERE id = ?", [id], function (err) {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to delete task" });
    } else {
      res.json({ message: "Task deleted" });
    }
  });
});

app.get("/subjects", (req, res) => {
  db.all("SELECT * FROM subjects ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to load subjects" });
    } else {
      res.json(rows);
    }
  });
});

app.post("/subjects", (req, res) => {
  const { name } = req.body;
  if (!name) {
    return res.status(400).json({ message: "Name is required" });
  }
  db.run(
    "INSERT INTO subjects (name, totalClasses, attendedClasses) VALUES (?, 0, 0)",
    [name],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to create subject" });
      } else {
        db.get(
          "SELECT * FROM subjects WHERE id = ?",
          [this.lastID],
          (err, row) => {
            if (err) {
              res
                .status(500)
                .json({ message: "Failed to retrieve created subject" });
            } else {
              res.status(201).json(row);
            }
          },
        );
      }
    },
  );
});

app.put("/subjects/:id", (req, res) => {
  const { id } = req.params;
  const { attended } = req.body;
  if (typeof attended !== "boolean") {
    return res.status(400).json({ message: "Attended boolean is required" });
  }

  db.get(
    "SELECT totalClasses, attendedClasses FROM subjects WHERE id = ?",
    [id],
    (err, row) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ message: "Database error" });
      }
      if (!row) {
        return res.status(404).json({ message: "Subject not found" });
      }

      const totalClasses = row.totalClasses + 1;
      const attendedClasses = attended
        ? row.attendedClasses + 1
        : row.attendedClasses;

      db.run(
        "UPDATE subjects SET totalClasses = ?, attendedClasses = ? WHERE id = ?",
        [totalClasses, attendedClasses, id],
        function (err) {
          if (err) {
            console.error(err);
            res
              .status(500)
              .json({ message: "Failed to update subject attendance" });
          } else {
            db.get(
              "SELECT * FROM subjects WHERE id = ?",
              [id],
              (err, updatedRow) => {
                if (err) {
                  res
                    .status(500)
                    .json({ message: "Failed to retrieve updated subject" });
                } else {
                  res.json(updatedRow);
                }
              },
            );
          }
        },
      );
    },
  );
});

app.delete("/subjects/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM subjects WHERE id = ?", [id], function (err) {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to delete subject" });
    } else {
      res.json({ message: "Subject deleted" });
    }
  });
});

app.get("/notes", (req, res) => {
  db.all("SELECT * FROM notes ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to load notes" });
    } else {
      res.json(rows);
    }
  });
});

app.post("/notes", (req, res) => {
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required" });
  }
  const now = new Date().toISOString();
  db.run(
    "INSERT INTO notes (title, content, createdAt, updatedAt) VALUES (?, ?, ?, ?)",
    [title, content, now, now],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to create note" });
      } else {
        db.get(
          "SELECT * FROM notes WHERE id = ?",
          [this.lastID],
          (err, row) => {
            if (err) {
              res
                .status(500)
                .json({ message: "Failed to retrieve created note" });
            } else {
              res.status(201).json(row);
            }
          },
        );
      }
    },
  );
});

app.put("/notes/:id", (req, res) => {
  const { id } = req.params;
  const { title, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ message: "Title and content are required" });
  }
  const now = new Date().toISOString();
  db.run(
    "UPDATE notes SET title = ?, content = ?, updatedAt = ? WHERE id = ?",
    [title, content, now, id],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update note" });
      } else {
        db.get("SELECT * FROM notes WHERE id = ?", [id], (err, row) => {
          if (err) {
            res
              .status(500)
              .json({ message: "Failed to retrieve updated note" });
          } else if (!row) {
            res.status(404).json({ message: "Note not found" });
          } else {
            res.json(row);
          }
        });
      }
    },
  );
});

app.delete("/notes/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM notes WHERE id = ?", [id], function (err) {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to delete note" });
    } else {
      res.json({ message: "Note deleted" });
    }
  });
});

app.get("/schedule", (req, res) => {
  db.all("SELECT * FROM schedule ORDER BY id DESC", [], (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to load schedule" });
    } else {
      res.json(rows);
    }
  });
});

app.post("/schedule", (req, res) => {
  const { day, subject, startTime, endTime, location } = req.body;
  if (!day || !subject || !startTime || !endTime) {
    return res
      .status(400)
      .json({ message: "Day, subject, startTime, and endTime are required" });
  }
  db.run(
    "INSERT INTO schedule (day, subject, startTime, endTime, location) VALUES (?, ?, ?, ?, ?)",
    [day, subject, startTime, endTime, location || null],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to create schedule item" });
      } else {
        db.get(
          "SELECT * FROM schedule WHERE id = ?",
          [this.lastID],
          (err, row) => {
            if (err) {
              res
                .status(500)
                .json({ message: "Failed to retrieve created schedule item" });
            } else {
              res.status(201).json(row);
            }
          },
        );
      }
    },
  );
});

app.put("/schedule/:id", (req, res) => {
  const { id } = req.params;
  const { day, subject, startTime, endTime, location } = req.body;
  if (!day || !subject || !startTime || !endTime) {
    return res
      .status(400)
      .json({ message: "Day, subject, startTime, and endTime are required" });
  }
  db.run(
    "UPDATE schedule SET day = ?, subject = ?, startTime = ?, endTime = ?, location = ? WHERE id = ?",
    [day, subject, startTime, endTime, location || null, id],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update schedule item" });
      } else {
        db.get("SELECT * FROM schedule WHERE id = ?", [id], (err, row) => {
          if (err) {
            res
              .status(500)
              .json({ message: "Failed to retrieve updated schedule item" });
          } else if (!row) {
            res.status(404).json({ message: "Schedule item not found" });
          } else {
            res.json(row);
          }
        });
      }
    },
  );
});

app.delete("/schedule/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM schedule WHERE id = ?", [id], function (err) {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to delete schedule item" });
    } else {
      res.json({ message: "Schedule item deleted" });
    }
  });
});

app.get("/study_sessions", (req, res) => {
  db.all("SELECT * FROM study_sessions ORDER BY date DESC", [], (err, rows) => {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to load study sessions" });
    } else {
      res.json(rows);
    }
  });
});

app.post("/study_sessions", (req, res) => {
  const { date, duration } = req.body;
  if (!date) {
    return res.status(400).json({ message: "Date is required" });
  }
  db.run(
    "INSERT OR REPLACE INTO study_sessions (date, duration) VALUES (?, ?)",
    [date, duration || 0],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to create study session" });
      } else {
        db.get(
          "SELECT * FROM study_sessions WHERE id = ?",
          [this.lastID],
          (err, row) => {
            if (err) {
              res
                .status(500)
                .json({ message: "Failed to retrieve created study session" });
            } else {
              res.status(201).json(row);
            }
          },
        );
      }
    },
  );
});

app.put("/study_sessions/:id", (req, res) => {
  const { id } = req.params;
  const { date, duration } = req.body;
  if (!date) {
    return res.status(400).json({ message: "Date is required" });
  }
  db.run(
    "UPDATE study_sessions SET date = ?, duration = ? WHERE id = ?",
    [date, duration || 0, id],
    function (err) {
      if (err) {
        console.error(err);
        res.status(500).json({ message: "Failed to update study session" });
      } else {
        db.get(
          "SELECT * FROM study_sessions WHERE id = ?",
          [id],
          (err, row) => {
            if (err) {
              res
                .status(500)
                .json({ message: "Failed to retrieve updated study session" });
            } else if (!row) {
              res.status(404).json({ message: "Study session not found" });
            } else {
              res.json(row);
            }
          },
        );
      }
    },
  );
});

app.delete("/study_sessions/:id", (req, res) => {
  const { id } = req.params;
  db.run("DELETE FROM study_sessions WHERE id = ?", [id], function (err) {
    if (err) {
      console.error(err);
      res.status(500).json({ message: "Failed to delete study session" });
    } else {
      res.json({ message: "Study session deleted" });
    }
  });
});

app.listen(PORT, () => {
  console.log(`Backend server listening on port ${PORT}`);
});
