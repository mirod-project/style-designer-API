import { Router } from "express";
import { createProduct, listProducts } from "../products.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { deletePhoto, isAllowedImage, receivePhoto, savePhoto } from "../upload.js";
import { validateProduct } from "../validate.js";

export const productsRouter = Router();

// an error can be a text or { site: "...", page: "..." } (price tiers)
const flat = (error) => (typeof error === "string" ? [error] : Object.values(error));

// GET /api/products -> every product (the Build Style page filters them itself)
productsRouter.get("/", (req, res) => {
    res.json(listProducts());
});

// POST /api/products -> add one product (form with a photo)
productsRouter.post("/", requireAdmin, receivePhoto, async (req, res) => {
    const { errors, product } = validateProduct(req.body ?? {});

    if (!req.file) errors.photo = "تصویر محصول را اضافه کنید.";
    else if (!isAllowedImage(req.file.buffer)) errors.photo = "فقط عکس با فرمت JPG، PNG یا WEBP مجاز است.";

    if (Object.keys(errors).length > 0) {
        // `error` = one message to show, `fields` = the message of every wrong field
        return res.status(400).json({ error: Object.values(errors).flatMap(flat)[0], fields: errors });
    }

    const fileName = await savePhoto(req.file.buffer);
    try {
        res.status(201).json(createProduct(product, fileName));
    } catch (err) {
        await deletePhoto(fileName); // do not leave a photo without a product
        throw err;
    }
});
