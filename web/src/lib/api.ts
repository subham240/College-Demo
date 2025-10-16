import axios from 'axios';
import { API_BASE, API_KEY } from './config';

export const api = axios.create({ baseURL: API_BASE, headers: { 'x-api-key': API_KEY } });
