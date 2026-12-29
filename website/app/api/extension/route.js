import {env} from 'cloudflare:workers'
import {getChatGPTUser} from '../../chatgpt-auth'
import {handle} from '../../extension-store.js'
export const dynamic='force-dynamic'
export async function GET(req){return handle(req,await getChatGPTUser(),env.DB)}
export async function POST(req){return handle(req,await getChatGPTUser(),env.DB)}
