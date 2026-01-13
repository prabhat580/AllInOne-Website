import { z } from 'zod';
import { insertScanSchema, scans, reports, rewrites } from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  scans: {
    list: {
      method: 'GET' as const,
      path: '/api/scans',
      responses: {
        200: z.array(z.custom<typeof scans.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/scans/:id',
      responses: {
        200: z.custom<typeof scans.$inferSelect & { reports: typeof reports.$inferSelect[], rewrites: typeof rewrites.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/scans',
      input: insertScanSchema,
      responses: {
        201: z.custom<typeof scans.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  analyze: {
    // Trigger analysis for a scan
    create: {
      method: 'POST' as const,
      path: '/api/scans/:id/analyze',
      input: z.object({
        types: z.array(z.enum(['seo', 'plagiarism', 'ai_detection', 'adsense'])),
      }),
      responses: {
        200: z.object({ message: z.string() }),
        404: errorSchemas.notFound,
      },
    }
  },
  rewrite: {
    create: {
      method: 'POST' as const,
      path: '/api/scans/:id/rewrite',
      input: z.object({
        content: z.string(),
        instructions: z.string().optional(),
      }),
      responses: {
        201: z.custom<typeof rewrites.$inferSelect>(),
      },
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
