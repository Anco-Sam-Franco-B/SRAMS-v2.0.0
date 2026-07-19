import express from "express";
import pool from "../config/db.js";
import path from "path";
import fs from "fs-extra";

import createBackup, {
    restoreBackup
} from "../cron/databaseBackup.js";


const BackupRouter = express.Router();

/**
 * @swagger
 * /backups:
 *   get:
 *     tags: [Backups]
 *     summary: Get all database backups
 *     operationId: getAllBackups
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of backups
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/DatabaseBackup'
 *       500:
 *         description: Failed to fetch backups
 */
BackupRouter.get("/", async(req,res)=>{
    try {
        const result =
        await pool.query(
            `
            SELECT *
            FROM database_backups
            ORDER BY created_at DESC
            `
        );
        res.json({
            success:true,
            data:result.rows
        });
    }catch(error){
        res.status(500)
        .json({
            success:false,
            message:error.message
        });
    }
});

/**
 * @swagger
 * /backups/trigger:
 *   post:
 *     tags: [Backups]
 *     summary: Trigger a manual database backup
 *     operationId: triggerBackup
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Backup created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 message: { type: string }
 *                 data: { type: object }
 *       500:
 *         description: Failed to create backup
 */
BackupRouter.post("/trigger",async(req,res)=>{
    try {
        const backup =
        await createBackup();
        res.status(200)
        .json({
            success:true,
            message:
            "Database backup created successfully",
            data:backup
        });
    }catch(error){
        res.status(500)
        .json({
            success:false,
            message:error.message
        });
    }
});

/**
 * @swagger
 * /backups/download/{id}:
 *   get:
 *     tags: [Backups]
 *     summary: Download a backup JSON file
 *     operationId: downloadBackup
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Backup file download
 *       404:
 *         description: Backup not found
 *       500:
 *         description: Failed to download backup
 */
BackupRouter.get(
"/download/:id",
async(req,res)=>{
try{
const result =
await pool.query(
`SELECT 
file_name,
file_path
FROM database_backups
WHERE id=$1`,
[req.params.id]
);
if(result.rows.length===0){
return res.status(404)
.json({
message:"Backup not found"
});
}
const backup =
result.rows[0];
res.download(
path.resolve(
backup.file_path
),
backup.file_name
);
}catch(error){
res.status(500)
.json({
message:error.message
});
}
});

/**
 * @swagger
 * /backups/view/{id}:
 *   get:
 *     tags: [Backups]
 *     summary: View backup JSON content
 *     operationId: viewBackup
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Backup content
 *       404:
 *         description: Backup not found
 *       500:
 *         description: Failed to view backup
 */
BackupRouter.get(
"/view/:id",
async(req,res)=>{
try{
const result =
await pool.query(
`SELECT file_path
FROM database_backups
WHERE id=$1
`,
[req.params.id]
);
if(result.rows.length===0){
return res.status(404)
.json({
message:"Backup not found"
});
}
const backup =
await fs.readJson(
result.rows[0].file_path
);
res.json(backup);
}catch(error){
res.status(500)
.json({
message:error.message
});
}
});

/**
 * @swagger
 * /backups/restore/{id}:
 *   post:
 *     tags: [Backups]
 *     summary: Restore database from backup
 *     operationId: restoreBackupById
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string, format: uuid }
 *     responses:
 *       200:
 *         description: Database restored successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 message: { type: string }
 *       404:
 *         description: Backup not found
 *       500:
 *         description: Failed to restore backup
 */
BackupRouter.post(
"/restore/:id",
async(req,res)=>{
try{
const result =
await pool.query(
`SELECT file_path
FROM database_backups
WHERE id=$1
`,
[req.params.id]
);
if(result.rows.length===0){
return res.status(404)
.json({
message:"Backup not found"
});
}
await restoreBackup(
result.rows[0].file_path
);
res.json({
success:true,
message:
"Database restored successfully"
});
}catch(error){
res.status(500)
.json({
message:error.message
});
}
});

export default BackupRouter;
