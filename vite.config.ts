import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import dotenv from 'dotenv';
import fs from 'fs';
import type { IncomingMessage, ServerResponse } from 'http';
import nodemailer from 'nodemailer';
import path from 'path';
import {defineConfig, type Connect} from 'vite';

dotenv.config();

function attachEmailRoutes(middlewares: Connect.Server) {
  const getSmtpCreds = () => {
    dotenv.config({ override: true });
    const user = (process.env.SMTP_USER || process.env.GMAIL_USER || '').trim();
    const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || '').trim();
    return { user, pass };
  };

  middlewares.use('/api/email-status', (_req: IncomingMessage, res: ServerResponse) => {
    const { user, pass } = getSmtpCreds();
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ configured: Boolean(user && pass), from: user }));
  });

  middlewares.use('/api/send-email', (req: IncomingMessage, res: ServerResponse) => {
    if (req.method !== 'POST') {
      res.statusCode = 405;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: 'Method not allowed' }));
      return;
    }

    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 100_000) req.destroy();
    });
    req.on('end', async () => {
      res.setHeader('Content-Type', 'application/json');
      try {
        const payload = JSON.parse(raw || '{}') as {
          to?: string | string[];
          subject?: string;
          body?: string;
          fromName?: string;
        };
        const recipients = Array.isArray(payload.to)
          ? payload.to.map((s) => String(s).trim()).filter(Boolean)
          : String(payload.to || '')
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean);

        if (recipients.length === 0 || !payload.subject?.trim() || !payload.body?.trim()) {
          res.statusCode = 400;
          res.end(JSON.stringify({ ok: false, error: 'Missing recipient, subject, or body.' }));
          return;
        }

        const { user, pass } = getSmtpCreds();
        if (!user || !pass) {
          res.statusCode = 200;
          res.end(
            JSON.stringify({
              ok: false,
              configured: false,
              error: 'SMTP_USER / SMTP_PASS not set in .env',
            })
          );
          return;
        }

        const transporter = nodemailer.createTransport({
          service: 'gmail',
          auth: { user, pass },
        });

        await transporter.sendMail({
          from: payload.fromName ? `"${payload.fromName}" <${user}>` : user,
          to: recipients.join(', '),
          subject: payload.subject.trim(),
          text: payload.body.trim(),
        });

        res.statusCode = 200;
        res.end(JSON.stringify({ ok: true, configured: true, sentTo: recipients }));
      } catch (err) {
        res.statusCode = 500;
        res.end(
          JSON.stringify({
            ok: false,
            configured: true,
            error: err instanceof Error ? err.message : 'Failed to send email via Gmail SMTP.',
          })
        );
      }
    });
  });
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'gmail-smtp-api',
        configureServer(server) {
          attachEmailRoutes(server.middlewares);
        },
        configurePreviewServer(server) {
          attachEmailRoutes(server.middlewares);
        },
      },
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." (e.g. generate_image output) still resolve
      // in production builds. Do not remove.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }
          const distDir = path.resolve(import.meta.dirname, 'dist');
          const srcAssets = path.resolve(import.meta.dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
    ],
    // Pre-bundle pre-installed React hook libraries at boot so lazy discovery
    // with HMR disabled cannot split React across mismatched .vite/deps hashes.
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          manualChunks(id: string) {
            if (!id.includes('node_modules')) return undefined;
            if (id.includes('framer-motion')) return 'vendor-motion';
            if (id.includes('firebase')) return 'vendor-firebase';
            if (id.includes('recharts') || id.includes('d3-')) return 'vendor-charts';
            if (id.includes('jspdf')) return 'vendor-pdf';
            return undefined;
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
