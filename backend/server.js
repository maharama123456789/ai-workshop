console.log("SERVER FILE STARTED");
const express  = require("express");
const cors     = require("cors");
const multer   = require("multer");
const path     = require("path");
const dotenv   = require("dotenv");
const { createClient } = require("@supabase/supabase-js");

require("dotenv").config();
// ── Load environment variables from .env file ──────────────────────────────────
dotenv.config();

const app  = express();
const PORT = process.env.PORT || 5000;

// ── Supabase Client Setup ──────────────────────────────────────────────────────
// Uses SUPABASE_URL and SUPABASE_KEY from your .env file
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

// ── Middleware ─────────────────────────────────────────────────────────────────
app.use(cors({
  origin: [
    "http://localhost:5173",   // Vite dev server
    "http://localhost:3000",   // CRA dev server
    process.env.FRONTEND_URL, // Production frontend URL
  ].filter(Boolean),
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Multer (file upload handler) ───────────────────────────────────────────────
// Stores file in memory as Buffer so we can send it to Supabase Storage
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB max
  fileFilter: (_req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Only image files are allowed (jpg, png, webp)"));
    }
  },
});

// ── Health Check ───────────────────────────────────────────────────────────────
// Visit http://localhost:5000/health to confirm server is running
app.get("/health", (_req, res) => {
  res.json({ status: "OK", message: "AI Workshop backend is running 🚀" });
});


// ── POST /api/register ─────────────────────────────────────────────────────────
// Receives: full_name, phone, email, workshop_type, payment_screenshot (file)
// Does:
//   1. Validates all required fields
//   2. Uploads screenshot to Supabase Storage (if provided)
//   3. Saves registration row to Supabase Database
//   4. Returns success / error JSON
app.post(
  "/api/register",
  upload.single("payment_screenshot"),
  async (req, res) => {
    try {
      const { full_name, phone, email, workshop_type } = req.body;

      // ── Validation ──────────────────────────────────────────────────────────
      if (!full_name || !phone || !email || !workshop_type) {
        return res.status(400).json({ error: "All fields are required." });
      }

      const emailRegex = /^\S+@\S+\.\S+$/;
      if (!emailRegex.test(email)) {
        return res.status(400).json({ error: "Invalid email address." });
      }

      // ── Upload screenshot to Supabase Storage ────────────────────────────────
      let screenshotUrl = null;

      if (req.file) {
        // Create a unique filename: timestamp_originalname
        const filename = `${Date.now()}_${req.file.originalname.replace(/\s/g, "_")}`;
        const filePath = `screenshots/${filename}`;

        const { error: uploadError } = await supabase.storage
          .from("workshop-payments") // Bucket name in Supabase Storage
          .upload(filePath, req.file.buffer, {
            contentType: req.file.mimetype,
            upsert: false,
          });

        if (uploadError) {
          console.error("Storage upload error:", uploadError.message);
          // Don't block registration if upload fails; just skip screenshot
        } else {
          // Get the public URL of the uploaded file
          const { data: urlData } = supabase.storage
            .from("workshop-payments")
            .getPublicUrl(filePath);
          screenshotUrl = urlData.publicUrl;
        }
      }

      // ── Insert into Supabase Database ─────────────────────────────────────────
      const { data, error: dbError } = await supabase
        .from("workshop_registrations")
        .insert([
          {
            full_name,
            phone,
            email,
            workshop_type,
            payment_screenshot: screenshotUrl,
            // created_at is set automatically by Supabase (default: now())
          },
        ])
        .select(); // Returns the inserted row

      if (dbError) {
        console.error("Database insert error:", dbError.message);
        return res.status(500).json({ error: "Failed to save registration. Try again." });
      }

      // ── Success ───────────────────────────────────────────────────────────────
      return res.status(201).json({
        message: "Registration successful!",
        registration: data[0],
      });

    } catch (err) {
      console.error("Unexpected error:", err.message);
      return res.status(500).json({ error: "Server error. Please try again." });
    }
  }
);

// ── GET /api/admin/registrations ───────────────────────────────────────────────
// Protected by a simple Bearer token (ADMIN_PASSWORD from .env)
// Usage: Send header  Authorization: Bearer <your-admin-password>
app.get("/api/admin/registrations", async (req, res) => {
  try {
    // ── Auth check ─────────────────────────────────────────────────────────────
    const authHeader = req.headers.authorization || "";
    const token      = authHeader.replace("Bearer ", "").trim();

    if (token !== process.env.ADMIN_PASSWORD) {
      return res.status(401).json({ error: "Unauthorized. Wrong password." });
    }

    // ── Fetch all rows from Supabase ───────────────────────────────────────────
    const { data, error } = await supabase
      .from("workshop_registrations")
      .select("*")
      .order("created_at", { ascending: false }); // Newest first

    if (error) {
      console.error("Database fetch error:", error.message);
      return res.status(500).json({ error: "Failed to fetch registrations." });
    }

    return res.json({ registrations: data });

  } catch (err) {
    console.error("Unexpected error:", err.message);
    return res.status(500).json({ error: "Server error." });
  }
});

// ── Global error handler for Multer errors ─────────────────────────────────────
app.use((err, _req, res, _next) => {
  if (err instanceof multer.MulterError || err.message) {
    return res.status(400).json({ error: err.message });
  }
  return res.status(500).json({ error: "Unknown server error." });
});

// ── Start Server ───────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n✅ AI Workshop backend running at http://localhost:${PORT}`);
  console.log(`   Health check: http://localhost:${PORT}/health\n`);
});