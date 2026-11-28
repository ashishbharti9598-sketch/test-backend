
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const db = require("./config/db");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Backend is running!");
});

// Test PostgreSQL connection
app.get("/test-db", async (req, res) => {
  try {
    const result = await db.query("SELECT NOW()");

    res.json({
      success: true,
      message: "PostgreSQL connected successfully!",
      databaseTime: result.rows[0].now
    });
  } catch (error) {
    console.error("Database error:", error.message);

    res.status(500).json({
      success: false,
      message: "Database connection failed"
    });
  }
});


// ========================================
// GET: Fetch all gallery images
// ========================================
app.get("/gallery_images", async (req, res) => {
  try {
    const result = await db.query(
      "SELECT * FROM gallery_images ORDER BY id DESC"
    );

    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Fetch gallery error:", error.message);
    res.status(500).json({
      error: "Failed to fetch gallery images"
    });
  }
});


// ========================================
// GET: Fetch gallery image by ID
// ========================================
app.get("/gallery_images/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      "SELECT * FROM gallery_images WHERE id = $1",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Image not found"
      });
    }

    res.status(200).json(result.rows[0]);
  } catch (error) {
    console.error("Get image error:", error.message);
    res.status(500).json({
      error: "Failed to fetch image"
    });
  }
});


// ========================================
// POST: Add new gallery image
// ========================================
app.post("/gallery_images", async (req, res) => {
  try {
    const { title, address, full_desc } = req.body;

    if (!address || typeof address !== "string" || !address.trim()) {
      return res.status(400).json({
        error: "Image address is required"
      });
    }

    const result = await db.query(
      `INSERT INTO gallery_images
       (title, address, full_desc)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [
        title?.trim() || "Untitled",
        address.trim(),
        full_desc?.trim() || ""
      ]
    );

    res.status(201).json({
      success: true,
      message: "Image added successfully",
      image: result.rows[0]
    });

  } catch (error) {
    console.error("Add image error:", error.message);
    res.status(500).json({
      error: "Failed to add image"
    });
  }
});


// ========================================
// PUT: Update gallery image
// ========================================
app.put("/gallery_images/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { title, address, full_desc } = req.body;

    if (!address || typeof address !== "string" || !address.trim()) {
      return res.status(400).json({
        error: "Image address is required"
      });
    }

    const result = await db.query(
      `UPDATE gallery_images
       SET title = $1,
           address = $2,
           full_desc = $3
       WHERE id = $4
       RETURNING *`,
      [
        title?.trim() || "Untitled",
        address.trim(),
        full_desc?.trim() || "",
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Image not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Image updated successfully",
      image: result.rows[0]
    });

  } catch (error) {
    console.error("Update image error:", error.message);
    res.status(500).json({
      error: "Failed to update image"
    });
  }
});


// ========================================
// DELETE: Delete gallery image
// ========================================
app.delete("/gallery_images/:id", async (req, res) => {
  try {
    const { id } = req.params;

    const result = await db.query(
      "DELETE FROM gallery_images WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Image not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Image deleted successfully",
      image: result.rows[0]
    });

  } catch (error) {
    console.error("Delete image error:", error.message);
    res.status(500).json({
      error: "Failed to delete image"
    });
  }
});



//service crud operations
app.get("/services", async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        id,
        title,
        slug,
        short_desc,
        full_desc,
        status,
        display_order AS "order",
        image,
        created_at,
        updated_at
      FROM services
      ORDER BY display_order ASC, id DESC
    `);

    res.json(result.rows);
  } catch (error) {
    console.error("Fetch services:", error.message);
    res.status(500).json({ error: "Failed to fetch services" });
  }
});
//Get one Service
app.get("/services/:id", async (req, res) => {
  try {
    const result = await db.query(`SELECT * FROM services WHERE id = $1`, [req.params.id]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "NOT FOUND" })
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get services:", error.message);
    res.status(500).json({ error: "Failed to fetch services" })
  }
})

//Post service

app.post("/services", async (req, res) => {
  try {
    const {
      title,
      slug,
      short_desc,
      full_desc,
      status = 'Active',
      order = 0,
      image = " "
    } = req.body;
    if (!title?.trim() || !slug?.trim()) {
      return res.status(400).json({
        error: "Title and  Slug are required"
      });
    }
    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({ error: "Invalide state" });
    }
    const result = await db.query(
      `INSERT INTO services
    (title, slug, short_desc, full_desc, status,display_order, image)
    VALUES($1,$2,$3,$4,$5,$6,$7)
    RETURNING
    id, title, slug, short_desc, full_desc, status, display_order AS "order", image, created_at, updated_at`,
      [
        title.trim(), slug.trim(), short_desc, full_desc, status, Number(order) || 0, image
      ]
    );
    res.status(201).json({
      success: true,
      message: "Service created successfully!",
      service: result.rows[0]
    });

  } catch (error) {
    console.log("Create Service:", error.message)
    if (error.code === "23505") {
      return res.status(409).json({
        error: "this slug is already exists"
      });
    }
    res.status(500).json({ error: "failed to create services" });
  }

});
// app.post("/services", async (req, res) => {
//   try {
//     const {
//       title,
//       slug,
//       short_desc = "",
//       full_desc = "",
//       status = "Active",
//       order = 0,
//       image = ""
//     } = req.body;

//     if (!title?.trim() || !slug?.trim()) {
//       return res.status(400).json({
//         error: "Title and slug are required"
//       });
//     }

//     if (!["Active", "Inactive"].includes(status)) {
//       return res.status(400).json({ error: "Invalid status" });
//     }

//     const result = await db.query(
//       `INSERT INTO services
//         (title, slug, short_desc, full_desc, status, display_order, image)
//        VALUES ($1, $2, $3, $4, $5, $6, $7)
//        RETURNING
//         id, title, slug, short_desc, full_desc,
//         status, display_order AS "order", image,
//         created_at, updated_at`,
//       [
//         title.trim(),
//         slug.trim(),
//         short_desc,
//         full_desc,
//         status,
//         Number(order) || 0,
//         image
//       ]
//     );

//     res.status(201).json({
//       success: true,
//       message: "Service created successfully",
//       service: result.rows[0]
//     });
//   } catch (error) {
//     console.error("Create service:", error.message);

//     if (error.code === "23505") {
//       return res.status(409).json({
//         error: "This slug already exists"
//       });
//     }

//     res.status(500).json({ error: "Failed to create service" });
//   }
// });




// Start Server

// PUT - Update service
app.put("/services/:id", async (req, res) => {
  try {
    const {
      title,
      slug,
      short_desc = "",
      full_desc = "",
      status = "Active",
      order = 0,
      image = ""
    } = req.body;

    if (!title?.trim() || !slug?.trim()) {
      return res.status(400).json({
        error: "Title and slug are required"
      });
    }

    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({ error: "Invalid status" });
    }

    const result = await db.query(
      `UPDATE services
       SET
         title = $1,
         slug = $2,
         short_desc = $3,
         full_desc = $4,
         status = $5,
         display_order = $6,
         image = $7,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $8
       RETURNING
         id, title, slug, short_desc, full_desc,
         status, display_order AS "order", image,
         created_at, updated_at`,
      [
        title.trim(),
        slug.trim(),
        short_desc,
        full_desc,
        status,
        Number(order) || 0,
        image,
        req.params.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Service not found" });
    }

    res.json({
      success: true,
      message: "Service updated successfully",
      service: result.rows[0]
    });
  } catch (error) {
    console.error("Update service:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        error: "This slug already exists"
      });
    }

    res.status(500).json({ error: "Failed to update service" });
  }
});

// DELETE service

app.delete("/services/:id", async (req, res) => {
  try {
    const result = await db.query(
      `DELETE FROM services
      WHERE id = $1 RETURNING id`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Service Not Found" });
    }
    res.json({
      success: true,
      message: "Service deleted successfully"
    });
  } catch (error) {
    console.error("Delete Service:", error.message);
    res.status(500).json({
      error: "Failed to Delete"
    });
  }
});

///GET team members

// GET all team members
app.get("/team-members", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT
        id,
        name,
        designation,
        bio,
        display_order AS "order",
        status,
        image,
        created_at,
        updated_at
       FROM team_members
       ORDER BY display_order ASC, id ASC`
    );

    res.json({
      success: true,
      members: result.rows
    });

  } catch (error) {
    console.error("Get team members:", error.message);

    res.status(500).json({
      error: "Failed to fetch team members"
    });
  }
});

// Get Ateam Member by id

app.get("/team-members/:id", async (req, res) => {
  try {
    const result = await db.query(
      `SELECT * FROM team_members
      WHERE id = $1`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "NOT FOUND" })
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error("Get services:", error.message);
    res.status(500).json({ error: "Failed to fetch team Member" })
  }
})


// Update a Team Member
app.put("/team-members/:id", async (req, res) => {
  try {
    const {
      name,
      designation,
      bio,
      order = 0,
      status = "Active",
      image = ""
    } = req.body;

    // Validate required fields
    if (!name?.trim() || !designation?.trim()) {
      return res.status(400).json({
        error: "Name and Designation are required"
      });
    }

    // Validate status
    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        error: "Invalid status"
      });
    }

    const result = await db.query(
      `UPDATE team_members
       SET
         name = $1,
         designation = $2,
         bio = $3,
         display_order = $4,
         status = $5,
         image = $6,
         updated_at = CURRENT_TIMESTAMP
       WHERE id = $7
       RETURNING
         id,
         name,
         designation,
         bio,
         display_order AS "order",
         status,
         image,
         created_at,
         updated_at`,
      [
        name.trim(),
        designation.trim(),
        bio,
        Number(order) || 0,
        status,
        image,
        req.params.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Team member not found"
      });
    }

    res.json({
      success: true,
      message: "Team member updated successfully",
      team: result.rows[0]
    });

  } catch (error) {
    console.error("Update team-member:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        error: "This member already exists"
      });
    }

    res.status(500).json({
      error: "Failed to update team member"
    });
  }
});

// Remove Member

app.delete("/team-members/:id", async (req, res) => {
  try {
    const result = await db.query(
      `DELETE FROM team_members
      WHERE id = $1
      RETURNING  id`,
      [req.params.id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({
        error: "Server Not Found"
      })
    }
    res.json({
      success: true,
      message: "Member Deleted Succesfully"
    });
  } catch (error) {
    console.error("Delete Member:", error.message);
    res.status(500).json({
      error: "Failed to Remove Member"
    });
  }
})


// Add a Team Member

app.post("/team-members", async (req, res) => {
  try {
    const {
      name,
      designation,
      bio,
      order = 0,
      status = "Active",
      image = ""
    } = req.body;

    // Validate required fields
    if (!name?.trim() || !designation?.trim()) {
      return res.status(400).json({
        error: "Name and Designation are required"
      });
    }

    // Validate status
    if (!["Active", "Inactive"].includes(status)) {
      return res.status(400).json({
        error: "Invalid status"
      });
    }

    const result = await db.query(
      `INSERT INTO team_members
       (name, designation, bio, display_order, status, image)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING
         id,
         name,
         designation,
         bio,
         display_order AS "order",
         status,
         image,
         created_at,
         updated_at`,
      [
        name.trim(),
        designation.trim(),
        bio,
        Number(order) || 0,
        status,
        image
      ]
    );

    res.status(201).json({
      success: true,
      message: "Member added successfully",
      team: result.rows[0]
    });

  } catch (error) {
    console.error("Adding Member:", error.message);

    if (error.code === "23505") {
      return res.status(409).json({
        error: "This member already exists"
      });
    }

    res.status(500).json({
      error: "Failed to create team member"
    });
  }
});



// ===============================
// DONATIONS APIs
// ===============================


// 1. GET ALL DONATIONS

app.get("/donations", async (req, res) => {
    try {
        const result = await db.query(`
            SELECT *
            FROM donations
            ORDER BY created_at DESC
        `);

        res.status(200).json(result.rows);

    } catch (error) {
        console.error("Fetch Donations:", error.message);

        res.status(500).json({
            error: "Failed to fetch donations"
        });
    }
});


// 2. GET SINGLE DONATION BY ID

app.get("/donations/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            `
            SELECT *
            FROM donations
            WHERE id = $1
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Donation not found"
            });
        }

        res.status(200).json(result.rows[0]);

    } catch (error) {
        console.error("Get Donation:", error.message);

        res.status(500).json({
            error: "Failed to fetch donation"
        });
    }
});


// 3. CREATE NEW DONATION

app.post("/donations", async (req, res) => {
    try {
        const {
            ref_id,
            name,
            email,
            phone,
            pan,
            message,
            field,
            amount,
            remark = "initiated"
        } = req.body;

        // Validation
        if (!ref_id?.trim() || !name?.trim() || amount === undefined || amount === null) {
            return res.status(400).json({
                error: "Reference ID, name and amount are required"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                error: "Amount must be a valid positive number"
            });
        }

        const allowedRemarks = [
            "initiated",
            "completed",
            "rejected"
        ];

        if (!allowedRemarks.includes(remark)) {
            return res.status(400).json({
                error: "Invalid donation status"
            });
        }

        const result = await db.query(
            `
            INSERT INTO donations
            (
                ref_id,
                name,
                email,
                phone,
                pan,
                message,
                field,
                amount,
                remark
            )
            VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)
            RETURNING *
            `,
            [
                ref_id.trim(),
                name.trim(),
                email || null,
                phone || null,
                pan || null,
                message || null,
                field || null,
                Number(amount),
                remark
            ]
        );

        res.status(201).json({
            message: "Donation created successfully",
            donation: result.rows[0]
        });

    } catch (error) {
        console.error("Create Donation:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                error: "Donation reference ID already exists"
            });
        }

        res.status(500).json({
            error: "Failed to create donation"
        });
    }
});


// 4. UPDATE COMPLETE DONATION

app.put("/donations/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const {
            ref_id,
            name,
            email,
            phone,
            pan,
            message,
            field,
            amount,
            remark
        } = req.body;

        if (!ref_id?.trim() || !name?.trim() || amount === undefined || amount === null) {
            return res.status(400).json({
                error: "Reference ID, name and amount are required"
            });
        }

        if (!Number.isFinite(Number(amount)) || Number(amount) <= 0) {
            return res.status(400).json({
                error: "Amount must be a valid positive number"
            });
        }

        const allowedRemarks = [
            "initiated",
            "completed",
            "rejected"
        ];

        if (!allowedRemarks.includes(remark)) {
            return res.status(400).json({
                error: "Invalid donation status"
            });
        }

        const result = await db.query(
            `
            UPDATE donations
            SET
                ref_id = $1,
                name = $2,
                email = $3,
                phone = $4,
                pan = $5,
                message = $6,
                field = $7,
                amount = $8,
                remark = $9,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $10
            RETURNING *
            `,
            [
                ref_id.trim(),
                name.trim(),
                email || null,
                phone || null,
                pan || null,
                message || null,
                field || null,
                Number(amount),
                remark,
                id
            ]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Donation not found"
            });
        }

        res.status(200).json({
            message: "Donation updated successfully",
            donation: result.rows[0]
        });

    } catch (error) {
        console.error("Update Donation:", error.message);

        if (error.code === "23505") {
            return res.status(409).json({
                error: "Donation reference ID already exists"
            });
        }

        res.status(500).json({
            error: "Failed to update donation"
        });
    }
});


// 5. UPDATE DONATION STATUS ONLY

app.patch("/donations/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { remark } = req.body;

        const allowedRemarks = [
            "initiated",
            "completed",
            "rejected"
        ];

        if (!remark || !allowedRemarks.includes(remark)) {
            return res.status(400).json({
                error: "Valid status is required: initiated, completed or rejected"
            });
        }

        const result = await db.query(
            `
            UPDATE donations
            SET
                remark = $1,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = $2
            RETURNING *
            `,
            [remark, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Donation not found"
            });
        }

        res.status(200).json({
            message: "Donation status updated successfully",
            donation: result.rows[0]
        });

    } catch (error) {
        console.error("Update Donation Status:", error.message);

        res.status(500).json({
            error: "Failed to update donation status"
        });
    }
});


// 6. DELETE DONATION

app.delete("/donations/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await db.query(
            `
            DELETE FROM donations
            WHERE id = $1
            RETURNING *
            `,
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Donation not found"
            });
        }

        res.status(200).json({
            message: "Donation deleted successfully",
            donation: result.rows[0]
        });

    } catch (error) {
        console.error("Delete Donation:", error.message);

        res.status(500).json({
            error: "Failed to delete donation"
        });
    }
});

//application management

//get application
app.get("/work-applications", async (req, res) => {
    try {
        const result = await db.query(
            `SELECT * FROM work_applications ORDER BY created_at DESC`
        );

        res.json(result.rows);

    } catch (error) {
        console.error("Fetch applications:", error.message);

        res.status(500).json({
            error: "Failed to fetch applications"
        });
    }
});

// update status of aplication
app.patch("/work-applications/:id", async (req, res) => {
    try {
        const { status } = req.body;
        const { id } = req.params;

        const allowedStatuses = [
            "New",
            "Under Review",
            "Approved",
            "Rejected"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                error: "Invalid application status"
            });
        }

        const result = await db.query(
            `UPDATE work_applications
             SET status = $1
             WHERE id = $2
             RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                error: "Application not found"
            });
        }

        res.json(result.rows[0]);

    } catch (error) {
        console.error("Update application:", error.message);

        res.status(500).json({
            error: "Failed to update application"
        });
    }
});

// POST: Save a new contact message
app.post("/messages", async (req, res) => {
    try {
        const { name, email, phone, subject, msg } = req.body;

        // Validate required fields
        if (!name?.trim() || !email?.trim() ||
            !subject?.trim() || !msg?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Name, email, subject and message are required."
            });
        }

        if (name.length > 100 || email.length > 255 ||
            subject.length > 200 || msg.length > 10000 ||
            (phone && phone.length > 20)) {
            return res.status(400).json({
                success: false,
                message: "One or more fields exceed the allowed length."
            });
        }

        const result = await db.query(
            `INSERT INTO messages
                (name, email, phone, subject, msg)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING id, name, email, phone, subject, msg, status, created_at`,
            [
                name.trim(),
                email.trim(),
                phone?.trim() || null,
                subject.trim(),
                msg.trim()
            ]
        );

        return res.status(201).json({
            success: true,
            message: "Contact message saved successfully.",
            data: result.rows[0]
        });

    } catch (error) {
        console.error("POST /messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to save contact message."
        });
    }
});


// GET: Fetch all messages for the admin dashboard
app.get("/messages", async (req, res) => {
    try {
        const result = await db.query(
            `SELECT id, name, email, phone, subject, msg, status, created_at
             FROM messages
             ORDER BY created_at DESC`
        );

        return res.status(200).json({
            success: true,
            messages: result.rows
        });

    } catch (error) {
        console.error("GET /messages error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch messages."
        });
    }
});


app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});
