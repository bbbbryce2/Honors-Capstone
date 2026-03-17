const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

// open the database
const db = new sqlite3.Database("./comments.db");

// GET comments for a page
app.get("/comments", (req, res) => {
    const pageId = req.query.page_id;

    let query = "SELECT * FROM comments ORDER BY created_at DESC";
    let params = [];

    if (pageId !== "all") {
        query = "SELECT * FROM comments WHERE page_id = ? ORDER BY created_at DESC";
        params = [pageId];
    }

    db.all(query, params, (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

// GET all distinct page IDs
app.get("/pages", (req, res) => {
    db.all("SELECT DISTINCT page_id FROM comments ORDER BY page_id ASC", [], (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });

        const pages = rows.map(r => r.page_id);
        res.json(pages);
    });
});

// POST a new comment
app.post("/comments", (req, res) => {
    const { page_id, username, content } = req.body;

    db.run(
        "INSERT INTO comments (page_id, username, content) VALUES (?, ?, ?)",
        [page_id, username, content],
        function (err) {
            if (err) return res.status(500).json({ error: err.message });

            // this.lastID is the autoincrement id
            res.json({ id: this.lastID });
        }
    );
});
// DELETE a comment
app.delete("/comments/:id", (req, res) => {
    const id = req.params.id;

    db.run("DELETE FROM comments WHERE id = ?", [id], function (err) {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

app.listen(3000, () => console.log("Server running on port 3000"));