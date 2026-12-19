import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

export const KIDS = ['unicorn', 'dragon']
const write = (file, data) => { fs.writeFileSync(file + '.tmp', JSON.stringify(data, null, 1), { mode: 0o600 }); fs.renameSync(file + '.tmp', file) }
const read = file => fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null

// 부모 PIN, 아이 비밀번호, 게스트 설정. 수업 기록은 여기에 두지 않는다.
export class Auth {
  constructor(dir) {
    fs.mkdirSync(dir, { recursive: true, mode: 0o700 })
    this.dir = dir; this.file = path.join(dir, 'state.json')
    const old = read(this.file)
    this.s = { home: old?.home, pin: old?.pin || null, secret: old?.secret || crypto.randomBytes(32).toString('hex'), kids: old?.kids || {}, guest: old?.guest ?? false }
    if (old?.days) this.archive(old)
  }
  // 프로필이 없던 때의 기록은 지우지 않고 따로 옮겨 둔다.
  archive(old) {
    const to = path.join(this.dir, 'old-' + new Date().toISOString().slice(0, 19).replace(/\D/g, ''))
    fs.mkdirSync(to, { mode: 0o700 })
    const { pin, secret, ...rest } = old
    write(path.join(to, 'state.json'), rest)
    for (const d of ['recordings', 'drawings']) if (fs.existsSync(path.join(this.dir, d))) fs.renameSync(path.join(this.dir, d), path.join(to, d))
    this.save()
  }
  save() { write(this.file, this.s) }
  static hash(pin) { const salt = crypto.randomBytes(16).toString('hex'); return { salt, hash: crypto.scryptSync(String(pin), salt, 32).toString('hex') } }
  static same(pin, saved) { return !!saved && crypto.timingSafeEqual(crypto.scryptSync(String(pin), saved.salt, 32), Buffer.from(saved.hash, 'hex')) }
  setPin(pin) { this.s.pin = Auth.hash(pin); this.save() }
  checkPin(pin) { return Auth.same(pin, this.s.pin) }
  setKid(kid, pin) { if (pin === null) delete this.s.kids[kid]; else this.s.kids[kid] = Auth.hash(pin); this.save() }
  checkKid(kid, pin) { return Auth.same(pin, this.s.kids[kid]) }
  sign(what) { return crypto.createHmac('sha256', this.s.secret).update(what).digest('hex') }
  family() { return this.sign('child') }
  // 비밀번호를 다시 정하면 전에 열어 둔 가게는 닫힌다.
  kid(kid) { return kid + '.' + this.sign('kid:' + kid + ':' + this.s.kids[kid]?.hash) }
}

// 한 아이의 수업 기록
export class Store {
  constructor(dir) {
    this.dir = dir; this.file = path.join(dir, 'state.json')
    for (const d of ['', 'recordings', 'drawings']) fs.mkdirSync(path.join(dir, d), { recursive: true, mode: 0o700 })
    this.s = read(this.file)
    if (!this.s) { this.s = Store.empty(); this.save() }
  }
  static empty() { return { id: crypto.randomBytes(4).toString('hex'), days: {}, coins: 0, items: [], words: {}, heard: [], drawings: [] } }
  save() { write(this.file, this.s) }
  put(kind, name, bytes) { fs.writeFileSync(path.join(this.dir, kind, name), bytes, { mode: 0o600 }) }
  erase() {
    for (const d of ['recordings', 'drawings'])
      for (const f of fs.readdirSync(path.join(this.dir, d))) fs.unlinkSync(path.join(this.dir, d, f))
    this.s = Store.empty(); this.save()
  }
}
