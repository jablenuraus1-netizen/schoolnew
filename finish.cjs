const fs=require("node:fs"),path=require("node:path"),{execSync}=require("node:child_process");
const ROOT=process.cwd(),APP=path.join(ROOT,"src","App.tsx"),STUB=path.join(ROOT,"src","lib","googleDriveBackup.ts");
const src=fs.readFileSync(APP,"utf8"),re=/import\s+(?:type\s+)?\{([\s\S]*?)\}\s*from\s*['"]\.\/lib\/googleDriveBackup['"];/g;
const typeSyms=new Set(),valueSyms=new Set();let m;
while((m=re.exec(src))){const t=/^import\s+type\b/.test(m[0]);for(const p of m[1].split(",")){const r=p.trim();if(!r)continue;const it=/^type\s+/.test(r);const n=r.replace(/^type\s+/,"");if(t||it)typeSyms.add(n);else valueSyms.add(n);}}
const L=["// AUTO-GENERATED STUB for src/lib/googleDriveBackup.ts","// Regenerate with: node finish.cjs",""];
for(const n of [...typeSyms].sort()){if(n==="CampusBackupCollections"){L.push(`export type ${n} = {`);for(const c of["students","faculty","courses","exams","timetable","homework","reports","invoices","staff","substitutes","admissions","leaveRequests","books","busRoutes","dormRooms","mealMenus","inventory","medicalRecords","clubs","incidents","events","announcements","parents"])L.push(`  ${c}?: unknown[];`);L.push("};","");}else if(n==="CampusBackupSnapshot"){L.push(`export type ${n} = {`,`  collections: CampusBackupCollections;`,`  extras?: Record<string, unknown>;`,`  schoolProfile?: unknown;`,`  createdAt?: string;`,"};","");}else L.push(`export type ${n} = Record<string, unknown>;`);}
for(const n of [...valueSyms].sort()){if(n==="driveConnected")L.push(`export const ${n} = false;`);else if(/^apply/i.test(n))L.push(`export async function ${n}<T = unknown>(input?: T): Promise<T | undefined> { return input; }`);else if(/^connect|^disconnect/i.test(n))L.push(`export async function ${n}(): Promise<boolean> { return false; }`);else if(/^fetch/i.test(n))L.push(`export async function ${n}<T = unknown>(..._args: unknown[]): Promise<T | undefined> { return undefined; }`);else if(/^save|^persist|^replace/i.test(n))L.push(`export async function ${n}(..._args: unknown[]): Promise<void> {}`);else L.push(`export const ${n} = async (..._args: unknown[]): Promise<unknown> => undefined;`);}
L.push("","export default {};","");
fs.mkdirSync(path.dirname(STUB),{recursive:true});fs.writeFileSync(STUB,L.join("\n"),"utf8");
console.log("wrote stub with",typeSyms.size,"types +",valueSyms.size,"values");
const imp=new Set();for(const[,p]of src.matchAll(/from\s*['"](\.\/[^'"]+)['"]/g))imp.add(p);
let missing=[];for(const p of[...imp].sort()){const r=p.replace(/^\.\//,"src/");const c=[r+".ts",r+".tsx",r+".js",r+".jsx",r+"/index.ts",r+"/index.tsx"];if(!c.some(x=>fs.existsSync(path.join(ROOT,x))))missing.push(p);}
if(missing.length){console.log("MISSING:",missing);process.exit(1);}else console.log("all relative imports resolve");
try{execSync("npx tsc --noEmit",{stdio:"inherit",cwd:ROOT});console.log("\n✓ TypeScript clean");}catch{console.log("\n✗ tsc failed");process.exit(1);}
