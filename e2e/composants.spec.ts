import { expect, test, type Page } from "@playwright/test";

const MIN_TARGET_PX = 44;
const PAGE = "/composants";

// Éléments qu'on touche : boutons, liens, onglets, interrupteurs, cases. Les entrées natives masquées
// (case, radio) sont couvertes par leur libellé, qui porte la zone tactile.
const TARGETS =
  "button, a[href], [role='tab'], [role='radio'], [role='switch'], label:has(input[type='checkbox']), label:has(input[type='radio']), select, input:not([type='checkbox']):not([type='radio']):not([type='file']):not([hidden]), textarea";

async function smallTargets(page: Page) {
  return page.$$eval(
    TARGETS,
    (elements, min) =>
      elements
        .map((element) => {
          // Le bouton des outils de développement de Next vit dans un shadow DOM : il n'appartient pas à l'application.
          if (element.getRootNode() instanceof ShadowRoot) return null;
          const box = element.getBoundingClientRect();
          const style = getComputedStyle(element);
          const visible =
            box.width > 0 &&
            box.height > 0 &&
            style.visibility !== "hidden" &&
            style.display !== "none";
          return {
            name: (element.textContent || element.getAttribute("aria-label") || element.tagName)
              .trim()
              .slice(0, 40),
            tag: element.tagName,
            width: Math.round(box.width),
            height: Math.round(box.height),
            visible,
          };
        })
        .filter((target): target is NonNullable<typeof target> => target !== null)
        .filter((target) => target.visible && (target.width < min || target.height < min)),
    MIN_TARGET_PX,
  );
}

test.describe("page de test des composants", () => {
  test("répond et montre un titre de page", async ({ page }) => {
    await page.goto(PAGE);
    await expect(page.getByRole("heading", { level: 1, name: "Composants DIA" })).toBeVisible();
  });

  test("n'a aucun défilement horizontal (TRA-05)", async ({ page }) => {
    await page.goto(PAGE);
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test("donne 44 px au moins à chaque cible tactile", async ({ page }) => {
    await page.goto(PAGE);
    const small = await smallTargets(page);
    expect(small, JSON.stringify(small, null, 1)).toEqual([]);
  });

  test("garde le thème sombre lisible : fond et texte s'inversent", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "dark" });
    await page.goto(PAGE);
    const colors = await page.evaluate(() => {
      const style = getComputedStyle(document.body);
      return { background: style.backgroundColor, color: style.color };
    });
    expect(colors.background).not.toBe(colors.color);
    await page.emulateMedia({ colorScheme: "light" });
    await page.reload();
    const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(light).not.toBe(colors.background);
  });
});

test.describe("surfaces", () => {
  test("une feuille s'ouvre, prend le focus, se ferme par Échap et rend le focus", async ({
    page,
  }) => {
    await page.goto(PAGE);
    const opener = page.getByRole("button", { name: "Ouvrir la feuille" });
    await opener.click();
    const dialog = page.getByRole("dialog", { name: "Surface sheet" });
    await expect(dialog).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("le menu s'ouvre au clavier et se ferme par Échap", async ({ page }) => {
    await page.goto(PAGE);
    const trigger = page.getByRole("button", { name: "Actions du bien" });
    await trigger.focus();
    await page.keyboard.press("Enter");
    await expect(page.getByRole("menuitem", { name: "Modifier" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("menuitem", { name: "Modifier" })).toBeHidden();
  });

  test("le menu du site s'ouvre sous 720 px et reste caché au-dessus", async ({
    page,
    viewport,
  }) => {
    await page.goto(PAGE);
    const menu = page.getByRole("button", { name: "Ouvrir le menu" });
    if ((viewport?.width ?? 0) < 720) await expect(menu).toBeVisible();
    else await expect(menu).toBeHidden();
  });
});

test.describe("marque des agences", () => {
  test("la couleur de l'agence change le bouton principal, pas celui de DIA", async ({ page }) => {
    await page.goto(PAGE);
    const background = (brand: string) =>
      page
        .locator(`[data-brand='${brand}'] button`)
        .first()
        .evaluate((element) => getComputedStyle(element).backgroundColor);
    const dia = await background("dia");
    const habitat = await background("habitat");
    const violet = await background("violet");
    expect(new Set([dia, habitat, violet]).size).toBe(3);
  });
});
