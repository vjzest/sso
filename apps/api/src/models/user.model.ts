import mongoose from "mongoose";

export interface IProjectAccess {
  project: string; // "chicago-visa" or "jet-passport"
  roleId: string;
  enabled: boolean;
}

export interface IUser extends mongoose.Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  username: string;
  image: string;
  ipRestriction: boolean;
  ipAddress: string;
  autoAssign: boolean;
  projectAccess: IProjectAccess[];
  isSuperAdmin: boolean;
  status: "Active" | "Archive";
}

const projectAccessSchema = new mongoose.Schema(
  {
    project: {
      type: String,
      required: true,
    },
    roleId: {
      type: String,
      required: true,
    },
    enabled: {
      type: Boolean,
      default: true,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema<IUser>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    username: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    image: {
      type: String,
      default: "",
    },
    ipRestriction: {
      type: Boolean,
      default: false,
    },
    ipAddress: {
      type: String,
      default: "",
    },
    autoAssign: {
      type: Boolean,
      default: false,
    },
    projectAccess: {
      type: [projectAccessSchema],
      default: [],
    },
    isSuperAdmin: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ["Active", "Archive"],
      default: "Active",
    },
  },
  { timestamps: true }
);

export const UserModel = mongoose.model<IUser>("users", userSchema);
