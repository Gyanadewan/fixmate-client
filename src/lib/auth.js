
import { betterAuth } from "better-auth";
import { MongoClient } from "mongodb";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { jwt } from "better-auth/plugins";

const client = new MongoClient(process.env.MONGODB_URI);
const db = client.db("fixmate");

export const auth = betterAuth({
   plugins: [
        jwt(), 
    ],
  session: ({
     cookieCache: {
       enabled: true,
       strategy: "jwt",
       maxAge: 7 * 24 * 60 *60
     }
  }),

  database: mongodbAdapter(db, {
    client,
  }),

  emailAndPassword: {
    enabled: true,
  },

  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "customer",
        input: true,
      },
      // Customer profile fields. Declaring them here lets the profile page
      // persist them through Better Auth's /api/auth/update-user endpoint.
      phone: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
      address: {
        type: "string",
        required: false,
        defaultValue: "",
        input: true,
      },
    },
  },

  databaseHooks: {
    user: {
      create: {
        // Public sign-up may choose customer or technician. Admin access is
        // only granted later from the admin dashboard or directly in MongoDB.
        before: async (user) => {
          const requestedRole = String(user.role || "customer").toLowerCase();

          return {
            data: {
              ...user,
              role: requestedRole === "technician" ? "technician" : "customer",
            },
          };
        },
      },
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    },
  },
});
