// Cron job registry
// Import and start all scheduled jobs here

export function startCronJobs() {
    // databaseBackup.js runs its own cron.schedule on import
    // Import it to ensure the backup schedule is active
    import('./databaseBackup.js');
}
