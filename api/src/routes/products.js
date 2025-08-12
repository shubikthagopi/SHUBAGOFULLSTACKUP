import express from 'express';
export default function(prisma){
  const router = express.Router();
  router.get('/', async (req,res)=> { const list = await prisma.product.findMany(); res.json(list); });
  router.post('/', async (req,res)=> { const data = req.body; const p=await prisma.product.create({data}); res.json(p); });
  return router;
}
