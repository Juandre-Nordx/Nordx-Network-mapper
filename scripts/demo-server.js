// Browser test fixture. No external database, no persistent accounts.
import {PGlite} from '@electric-sql/pglite';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import {readFile,mkdtemp} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {createApp} from '../src/app.js';
import {isProduction} from '../src/config.js';
if(isProduction()||!process.env.DEMO_PASSWORD)throw Error('Development fixture only');
const db=new PGlite();
await db.exec(await readFile(new URL('../src/schema.sql',import.meta.url),'utf8'));
await db.query("INSERT INTO users(email,name,role,password_hash) VALUES('demo@example.test','Demo manager','admin',$1)",[await bcrypt.hash(process.env.DEMO_PASSWORD,10)]);
const app=createApp({db,sessionStore:new session.MemoryStore(),sessionSecret:randomBytes(48).toString('hex'),uploadDir:await mkdtemp('/tmp/nordx-demo-')});
const server=app.listen(0,'127.0.0.1',()=>console.log(server.address().port));
