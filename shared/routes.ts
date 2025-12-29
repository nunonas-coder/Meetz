import { z } from 'zod';
import { 
  insertVenueSchema, 
  insertEventSchema, 
  insertStaycationSchema,
  insertDealSchema,
  insertUserActionSchema,
  insertSavedItemSchema,
  venues, events, staycations, deals, userActions, savedItems 
} from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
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

// ============================================
// API CONTRACT
// ============================================
// Helper for coercing string query params to booleans
const booleanString = z.preprocess(
  (val) => val === 'true' || val === true,
  z.boolean()
).optional();

export const api = {
  venues: {
    list: {
      method: 'GET' as const,
      path: '/api/venues',
      input: z.object({
        area: z.string().optional(),
        category: z.string().optional(),
        search: z.string().optional(),
        hasVoucher: booleanString,
        priceLevel: z.coerce.number().optional(),
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof venues.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/venues/:id',
      responses: {
        200: z.custom<typeof venues.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  events: {
    list: {
      method: 'GET' as const,
      path: '/api/events',
      input: z.object({
        area: z.string().optional(),
        date: z.string().optional(),
        walkableFromMetro: booleanString,
      }).optional(),
      responses: {
        200: z.array(z.custom<typeof events.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/events/:id',
      responses: {
        200: z.custom<typeof events.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  planner: {
    generate: {
      method: 'POST' as const,
      path: '/api/planner',
      input: z.object({
        who: z.string(), // e.g. "friends", "couple", "family"
        mood: z.string(), // e.g. "chill", "party", "romantic"
        budget: z.coerce.number(), // 1-3
        area: z.string().optional(),
        vouchers: z.boolean(),
      }),
      responses: {
        200: z.array(z.object({
          recommendation: z.string(),
          reason: z.string(),
          voucherAvailability: z.boolean(),
          mockTravelTime: z.string(),
          venueId: z.number().optional(),
        })),
        500: errorSchemas.internal,
      },
    },
  },
  chat: {
    message: {
      method: 'POST' as const,
      path: '/api/chat',
      input: z.object({
        message: z.string(),
      }),
      responses: {
        200: z.object({
          response: z.string(),
          suggestions: z.array(z.object({
            id: z.number(),
            name: z.string(),
            type: z.enum(['VENUE', 'EVENT']),
          })).optional(),
          actionType: z.enum(['BOOK', 'SHOW_NEARBY', 'SAVE', 'BUILD_PLAN', 'NONE']).optional(),
        }),
        500: errorSchemas.internal,
      },
    },
  },
  admin: {
    // Basic CRUD for admin panel - simplified for MVP
    venues: {
      create: {
        method: 'POST' as const,
        path: '/api/admin/venues',
        input: insertVenueSchema,
        responses: {
          201: z.custom<typeof venues.$inferSelect>(),
        },
      },
      update: {
        method: 'PUT' as const,
        path: '/api/admin/venues/:id',
        input: insertVenueSchema.partial(),
        responses: {
          200: z.custom<typeof venues.$inferSelect>(),
        },
      },
      delete: {
        method: 'DELETE' as const,
        path: '/api/admin/venues/:id',
        responses: {
          204: z.void(),
        },
      },
    },
  },
  actions: {
    log: {
      method: 'POST' as const,
      path: '/api/actions',
      input: insertUserActionSchema,
      responses: {
        201: z.custom<typeof userActions.$inferSelect>(),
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
