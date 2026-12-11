import multer from "multer";

// unknown address under /api
export const notFound = (req, res) => res.status(404).json({ error: "آدرس پیدا نشد." });

// Any error thrown inside a route ends up here, so the server never crashes and never leaks details.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
    if (err instanceof multer.MulterError) {
        const message =
            err.code === "LIMIT_FILE_SIZE" ? "حجم عکس باید کمتر از ۵ مگابایت باشد." : "فرم ارسال‌شده معتبر نیست.";
        return res.status(400).json({ error: message });
    }
    if (err.type === "entity.parse.failed") return res.status(400).json({ error: "درخواست معتبر نیست." });

    console.error(err); // the details stay in the terminal only
    res.status(500).json({ error: "خطای داخلی سرور؛ دوباره تلاش کنید." });
}
