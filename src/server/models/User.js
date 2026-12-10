import mongoose from 'mongoose';
import { withLocalFallback } from '../lib/modelProxy.js';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
});

export default withLocalFallback('users', mongoose.model('User', userSchema));