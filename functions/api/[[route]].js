import { Hono } from 'hono'
import { handle } from 'hono/cloudflare-pages'

const app = new Hono().basePath('/api')

// دریافت همه مشتریان
// دریافت مشتریان (با قابلیت جستجو)
app.get('/customers', async (c) => {
  try {
    const query = c.req.query('q'); // دریافت کلمه جستجو شده از آدرس

    if (query) {
      // اگر کاربر چیزی جستجو کرده باشد
      const searchParam = `%${query}%`;
      const { results } = await c.env.DB.prepare(`
        SELECT * FROM customers 
        WHERE name LIKE ? 
        OR surname LIKE ? 
        OR national_code LIKE ? 
        OR mobile LIKE ? 
        OR address LIKE ?
        ORDER BY id DESC
      `).bind(searchParam, searchParam, searchParam, searchParam, searchParam).all();
      return c.json(results);
    } else {
      // اگر جستجویی در کار نباشد، همه را برگردان
      const { results } = await c.env.DB.prepare('SELECT * FROM customers ORDER BY id DESC').all();
      return c.json(results);
    }
  } catch (e) {
    return c.json({ error: e.message }, 500);
  }
})

// ثبت مشتری جدید
app.post('/customers', async (c) => {
  try {
    const { name, surname, national_code, mobile, address } = await c.req.json()
    const info = await c.env.DB.prepare(
      'INSERT INTO customers (name, surname, national_code, mobile, address) VALUES (?, ?, ?, ?, ?)'
    ).bind(name, surname, national_code, mobile, address).run()
    
    return c.json({ success: true, id: info.meta.last_row_id }, 201)
  } catch (e) {
    return c.json({ error: e.message }, 500)
  }
})

// حذف مشتری
app.delete('/customers/:id', async (c) => {
  try {
    const id = c.req.param('id')
    await c.env.DB.prepare('DELETE FROM customers WHERE id = ?').bind(id).run()
    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: e.message }, 500)
  }
})

// ویرایش مشتری
app.put('/customers/:id', async (c) => {
  try {
    const id = c.req.param('id')
    const { name, surname, national_code, mobile, address } = await c.req.json()
    
    await c.env.DB.prepare(
      'UPDATE customers SET name = ?, surname = ?, national_code = ?, mobile = ?, address = ? WHERE id = ?'
    ).bind(name, surname, national_code, mobile, address, id).run()

    return c.json({ success: true })
  } catch (e) {
    return c.json({ error: e.message }, 500)
  }
})

export const onRequest = handle(app)