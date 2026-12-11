// Everything that talks to the "products" table lives here (save one, read all).
import { db } from "./db.js";
import { seasons as allSeasons } from "./catalog.js";

const insertStatement = db.prepare(`
    INSERT INTO products (
        name, main_category, sub_category, gender, seasons, style, material, color_name, color_hex, image,
        economic_site, economic_page, economic_price, luxury_site, luxury_page, luxury_price
    ) VALUES (
        @name, @mainCategory, @subCategory, @gender, @seasons, @style, @material, @colorName, @colorHex, @image,
        @economicSite, @economicPage, @economicPrice, @luxurySite, @luxuryPage, @luxuryPrice
    )
`);
const selectAll = db.prepare("SELECT * FROM products ORDER BY id DESC"); // newest first
const selectOne = db.prepare("SELECT * FROM products WHERE id = ?");

// "#بهار #پاییز ..." the small grey line under the product name on the Build page
function makeSubtitle(row, seasonList) {
    const genderWord = { آقا: "مردانه", خانوم: "زنانه" }[row.gender];
    const seasonWords = seasonList.includes("چهارفصل") ? ["چهارفصل"] : seasonList;
    const styleWord = row.style?.split(/[\s(]/)[0]; // first word of the style, e.g. "کلاسیک"
    return [genderWord, ...seasonWords, styleWord]
        .filter(Boolean)
        .map((tag) => `#${tag}`)
        .join(" ");
}

// database row -> the same shape as the products in src/data/buildItems.js
function toApi(row) {
    const seasonList = JSON.parse(row.seasons);
    return {
        id: row.id,
        name: row.name,
        subtitle: makeSubtitle(row, seasonList),
        image: `/uploads/${row.image}`,
        mainCategory: row.main_category,
        subCategory: row.sub_category,
        gender: row.gender,
        // "all seasons" must match every season filter (same rule as the dummy data)
        season: seasonList.includes("چهارفصل") ? allSeasons : seasonList,
        style: row.style,
        material: row.material,
        color: row.color_hex, // a hex from the filter list, or null
        colorName: row.color_name, // what the admin typed
        prices: {
            economic: { site: row.economic_site, page: row.economic_page, price: row.economic_price },
            luxury: { site: row.luxury_site, page: row.luxury_page, price: row.luxury_price },
        },
        createdAt: row.created_at,
    };
}

export function createProduct(product, imageFileName) {
    const result = insertStatement.run({
        name: product.name,
        mainCategory: product.mainCategory,
        subCategory: product.subCategory,
        gender: product.gender,
        seasons: JSON.stringify(product.seasons),
        style: product.style,
        material: product.material,
        colorName: product.colorName,
        colorHex: product.colorHex,
        image: imageFileName,
        economicSite: product.economic.site,
        economicPage: product.economic.page,
        economicPrice: product.economic.price,
        luxurySite: product.luxury.site,
        luxuryPage: product.luxury.page,
        luxuryPrice: product.luxury.price,
    });
    return toApi(selectOne.get(result.lastInsertRowid));
}

export const listProducts = () => selectAll.all().map(toApi);
