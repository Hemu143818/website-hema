import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import ratesRouter from "./rates";
import productsRouter from "./products";
import categoriesRouter from "./categories";
import preordersRouter from "./preorders";
import chatRouter from "./chat";
import cartRouter from "./cart";
import wishlistRouter from "./wishlist";
import ordersRouter from "./orders";
import reviewsRouter from "./reviews";
import adminRouter from "./admin";
import sellerRouter from "./seller";
import uploadRouter from "./upload";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(ratesRouter);
router.use(productsRouter);
router.use(categoriesRouter);
router.use(preordersRouter);
router.use(chatRouter);
router.use(cartRouter);
router.use(wishlistRouter);
router.use(ordersRouter);
router.use(reviewsRouter);
router.use(adminRouter);
router.use(sellerRouter);
router.use(uploadRouter);

export default router;
