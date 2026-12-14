module.exports = {
  apps: [
    {
      name: "eazstore-api",
      cwd: "./backend",
      script: "server.js",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 5000,
      },
    },
    {
      name: "eazstore-web",
      cwd: "./eazstore",
      script: "npm",
      args: "start",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3000,
      },
    },
    {
      name: "eazstore-admin",
      cwd: "./Admin Panel",
      script: "npm",
      args: "start -- -p 3001",
      instances: 1,
      autorestart: true,
      max_memory_restart: "512M",
      env: {
        NODE_ENV: "production",
        PORT: 3001,
      },
    },
  ],
};
