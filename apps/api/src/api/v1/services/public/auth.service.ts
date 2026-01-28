import jwt, { SignOptions } from "jsonwebtoken";
import bcrypt from "bcryptjs";
import config from "../../../../config";
import { UserModel, IUser } from "../../../../models";
import AppError from "../../../../utils/AppError";

const signToken = (id: string) => {
  const options: SignOptions = {
    expiresIn: config.jwt.expiresIn as any,
  };
  return jwt.sign({ id }, config.jwt.secret as string, options);
};

export const loginUser = async (email: string, password: string) => {
  if (!email || !password) {
    throw new AppError("Please provide email and password", 400);
  }

  const user = await UserModel.findOne({ email, status: "Active" });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    throw new AppError("Incorrect email or password", 401);
  }

  const token = signToken(user._id.toString());

  const userObj = user.toObject();
  const { password: _, ...userWithoutPassword } = userObj;

  return { user: userWithoutPassword, token };
};

export const createSuperAdmin = async (userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) => {
  const existingUser = await UserModel.findOne({ email: userData.email });
  if (existingUser) {
    throw new AppError("User with this email already exists", 400);
  }

  const hashedPassword = await bcrypt.hash(userData.password, 12);

  const superAdmin = await UserModel.create({
    ...userData,
    password: hashedPassword,
    isSuperAdmin: true,
    status: "Active",
    projectAccess: [],
  });

  const token = signToken(superAdmin._id.toString());

  const userObj = superAdmin.toObject();
  const { password: _, ...userWithoutPassword } = userObj;

  return { user: userWithoutPassword, token };
};
