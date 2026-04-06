const express = require('express');
const db = require('./database');
const swaggerUi = require("swagger-ui-express");
const YAML = require("yamljs");



const app = express();
app.use(express.json());

const PORT = 3000;

// Route test
app.get('/', (req, res) => {
  res.json("🚀 API Personnes fonctionne !");
});


// ✅ GET ALL
app.get('/personnes', (req, res) => {
  db.all("SELECT * FROM personnes", [], (err, rows) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }
    res.json({ message: "success", data: rows });
  });
});


// ✅ GET BY ID
app.get('/personnes/:id', (req, res) => {
  const id = req.params.id;

  db.get("SELECT * FROM personnes WHERE id = ?", [id], (err, row) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    if (!row) {
      return res.status(404).json({ message: "Personne non trouvée" });
    }

    res.json({ message: "success", data: row });
  });
});


// ✅ POST
app.post('/personnes', (req, res) => {
  const { nom, adresse } = req.body;

  if (!nom) {
    return res.status(400).json({ error: "Nom obligatoire" });
  }

  db.run(
    `INSERT INTO personnes (nom, adresse) VALUES (?, ?)`,
    [nom, adresse],
    function (err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      res.json({
        message: "success",
        data: { id: this.lastID }
      });
    }
  );
});


// ✅ PUT
app.put('/personnes/:id', (req, res) => {
  const id = req.params.id;
  const { nom, adresse } = req.body;

  db.run(
    `UPDATE personnes SET nom = ?, adresse = ? WHERE id = ?`,
    [nom, adresse, id],
    function (err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: "Personne non trouvée" });
      }

      res.json({ message: "success" });
    }
  );
});


// ✅ DELETE
app.delete('/personnes/:id', (req, res) => {
  const id = req.params.id;

  db.run(
    `DELETE FROM personnes WHERE id = ?`,
    [id],
    function (err) {
      if (err) {
        return res.status(400).json({ error: err.message });
      }

      if (this.changes === 0) {
        return res.status(404).json({ message: "Personne non trouvée" });
      }

      res.json({ message: "success" });
    }
  );
});


const swaggerDocument = YAML.load("./openapi.yaml");

app.use("/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(swaggerDocument)
);




// 🚀 START SERVER
app.listen(PORT, () => {
  console.log(`🔥 Server running on http://localhost:${PORT}`);
});