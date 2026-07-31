import { Mongoose } from "mongoose";

declare global {
  var mongooseConnection: {
    conn: Mongoose | null;
    promise: Promise<Mongoose> | null;
  };
}

export {};