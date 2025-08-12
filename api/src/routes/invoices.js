import express from 'express';
export default function(prisma){
  const router = express.Router();
  router.get('/', async (req,res)=>{ const inv = await prisma.invoice.findMany(); res.json(inv); });
  router.post('/', async (req,res)=>{
    const { customer, items } = req.body;
    // calculate totals with gst per line (items = [{ productId, qty, price, gst }])
    let subtotal=0, tax=0;
    for(const it of items){ subtotal += it.price*it.qty; tax += Math.round(it.price*it.qty*(it.gst/100)); }
    const total = subtotal + tax;
    const invoice = await prisma.invoice.create({ data:{ customer, subtotal, tax, total } });
    res.json(invoice);
  });
  return router;
}
