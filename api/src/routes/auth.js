import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
export default function(prisma){
  const router = express.Router();
  router.post('/login', async (req,res)=>{
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where:{ email } });
    if(!user) return res.status(400).json({ error:'Invalid' });
    const ok = bcrypt.compareSync(password, user.password);
    if(!ok) return res.status(400).json({ error:'Invalid' });
    const token = jwt.sign({ id:user.id, role:user.role }, process.env.JWT_SECRET);
    res.json({ token, user:{ id:user.id, email:user.email, role:user.role } });
  });
  return router;
}
