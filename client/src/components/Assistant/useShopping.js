import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import API from "../../api/axios";
import { getAddresses } from "../../api/addressApi";
import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { useProducts } from "../../context/ProductContext";
import { searchResults } from "../../utils/products";
import { describeGifts, giftRequest, rankGifts } from "./gifts";
import { clean, confirmed, findItems, isBuyNow, money, position, reviewKey, selection } from "./commands";

export const starters = ["Birthday gifts for Mom", "Show me smartphones", "Show my cart"];
const reviewSteps = ["Review order", "Show my cart"];
const checkoutSteps = ["Use first address", "Cash on delivery", "Review order"];

export function useShopping() {
  const { products, loading, error } = useProducts();
  const { isLoggedIn } = useAuth();
  const cart = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const page = location.pathname;
  const inCart = cart.basket.map((row) => row.product).filter(Boolean);

  // A spoken follow-up can arrive while React is still rendering the new page.
  function visibleItems() {
    const { pathname, search } = window.location;
    if (pathname === "/search") return searchResults(products, new URLSearchParams(search));
    if (pathname.startsWith("/product/")) {
      const slug = pathname.slice("/product/".length);
      return products.filter((product) => product.slug === slug);
    }
    if (pathname === "/checkout") return cart.cartItems.map((row) => row.product).filter(Boolean);
    return pathname === "/cart" ? inCart : [];
  }

  const gifts = useRef(null);
  const [pending, setPending] = useState(null);
  const review = pending && pending.route === location.key && pending.key === reviewKey(cart) ? pending : null;

  useEffect(() => {
    if (!pending) return;
    const timeout = setTimeout(() => setPending(null), review ? Math.max(0, review.expires - Date.now()) : 0);
    return () => clearTimeout(timeout);
  }, [pending, review]);

  function go(url, state) {
    navigate(url, { state });
    window.scrollTo(0, 0);
  }

  function show(list, title, advice) {
    const picks = list.slice(0, 50);
    if (!picks.length)
      return { text: advice || "I couldn't find a match. Try another product or budget.", actions: starters };
    const query = new URLSearchParams({ q: title, items: picks.map((p) => p.slug).join(",") });
    go("/search?" + query);
    const cheapest = selection("cheapest", picks);
    const summary =
      picks.length === 1
        ? picks[0].name + " costs " + money(picks[0].price) + "."
        : "I found " + picks.length + " options. Prices start at " + money(cheapest.price) + ".";
    return {
      text: advice || summary,
      title,
      count: picks.length,
      startPrice: cheapest.price,
      picks: picks.slice(0, 3),
      actions: ["Open the first one", "Open the cheapest"],
    };
  }

  async function showGifts(request, question, ai, signal) {
    const { candidates, alternatives } = rankGifts(products, request);
    let choices = candidates;
    let advice = "";
    if (ai && isLoggedIn && candidates.length) {
      // Advice may reorder eligible gifts, but it never overrides stock or the budget.
      try {
        const { data } = await API.post(
          "/assistant",
          {
            question,
            giftSlugs: candidates.slice(0, 40).map((i) => i.product.slug),
            context: visibleItems()
              .slice(0, 8)
              .map((p) => p.slug),
          },
          { signal, timeout: 18000 },
        );
        const chosen = data.slugs
          .map((slug) => candidates.find((i) => i.product.slug === slug))
          .filter(Boolean);
        if (chosen.length) {
          choices = chosen.concat(candidates.filter((i) => !chosen.includes(i)));
          if (!/deliver|tomorrow|arriv|shipping|guarantee/i.test(data.answer)) advice = data.answer;
        }
      } catch {
        // The built-in adviser still works if the model is unavailable.
      }
    }
    if (signal.aborted) return;
    const picks = choices.slice(0, 6);
    const { title, limit, timing, text } = describeGifts(request, picks, alternatives);
    gifts.current = { ...request, firstPrice: picks[0]?.product.price };
    const query = new URLSearchParams({ q: title, items: picks.map((i) => i.product.slug).join(",") });
    const reasons = Object.fromEntries(picks.map((i) => [i.product.slug, i.reason]));
    go("/search?" + query, { gift: { title, limit, timing, reasons, alternatives } });
    const actions = limit ? ["All budgets"] : ["Under ₹1,000"];
    if (picks.length) actions.unshift("Open the first one");
    if (candidates.length > 3) actions.push("More ideas");
    else if (request.likes.length) actions.push("All interests");
    return {
      text: advice && !alternatives ? [advice, timing].filter(Boolean).join(" ") : text,
      picks: picks.slice(0, 3).map((i) => i.product),
      actions,
    };
  }

  function openProduct(product) {
    if (!product) return { text: "Which product would you like? Try “show me smartphones”." };
    go("/product/" + product.slug);
    return {
      text:
        product.name +
        " costs " +
        money(product.price) +
        ". " +
        (product.stock > 0 ? "Say “Buy now” or “Add it to cart”." : "It’s sold out."),
      actions: product.stock > 0 ? ["Buy now", "Add it to cart", "Tell me more"] : starters,
    };
  }

  function signIn(product) {
    return {
      text: "Sign in to use your cart and checkout. I won't add anything until you ask again.",
      login: product ? "/product/" + product.slug : "/cart",
    };
  }

  async function checkout(text) {
    if (!isLoggedIn) return signIn();
    if (!cart.itemCount) return { text: cart.direct ? "This item is unavailable." : "Your cart is empty.", actions: starters };
    if (page !== "/checkout") go("/checkout");
    if (/\baddress\b/.test(text)) {
      const addresses = await getAddresses();
      const index = position(text);
      const chosen =
        index === null
          ? addresses.find((a) => a.addressType && text.includes(a.addressType.toLowerCase())) ||
            (addresses.length === 1 ? addresses[0] : undefined)
          : addresses[index];
      if (!chosen)
        return {
          text: addresses.length
            ? "Choose an address on the page or say “Use first address”."
            : "Add your first address on the checkout page. Keep private details out of chat.",
        };
      cart.setShippingAddress(chosen);
      return {
        text: "Selected your " + (chosen.addressType || "saved") + " address. Check it on the page.",
        actions: reviewSteps,
      };
    }
    if (/\b(cash on delivery|cod|cash|pay on delivery)\b/.test(text)) {
      cart.setPaymentMethod("COD");
      return {
        text: "Cash on delivery selected.",
        actions: cart.shippingAddress ? reviewSteps : checkoutSteps,
      };
    }
    if (!cart.shippingAddress) {
      return {
        text: "Checkout is open. Choose a saved address or add one on the page, then say “Review order”.",
        actions: checkoutSteps,
      };
    }
    if (page !== "/checkout" || !/\b(review|place|submit|complete|finish)\b/.test(text)) {
      return {
        text: "Your total is " + money(cart.total) + ". Check the delivery details, then say “Review order”.",
        actions: reviewSteps,
      };
    }
    if (cart.paymentMethod !== "COD") {
      return {
        text: "Online payments are demo only. Use the page to review, or choose cash on delivery.",
        actions: ["Cash on delivery"],
      };
    }
    const code = String(1000 + (crypto.getRandomValues(new Uint32Array(1))[0] % 9000));
    setPending({ route: location.key, key: reviewKey(cart), expires: Date.now() + 90000, code });
    const summary = cart.cartItems.map((i) => i.quantity + " × " + i.product.name).join(", ");
    return {
      text:
        summary +
        ". Total " +
        money(cart.total) +
        " by cash on delivery. Check the address. To place this order, say “Confirm order” followed by the four digits on screen.",
      actions: ["Cancel"],
    };
  }

  async function run(input, ai, signal, openSlug) {
    const text = clean(input);
    setPending(null);
    if (openSlug && !review && window.location.pathname === "/search") {
      const items = visibleItems();
      if (items.length === 1 && items[0].slug === openSlug) return openProduct(items[0]);
    }
    const buying = isBuyNow(text);
    if (!buying && /^(confirm|yes|ok|okay|sure|go ahead)\b/.test(text)) {
      if (!review && !text.startsWith("confirm"))
        return { text: "Say the next action, like “Add it to cart” or “Checkout”." };
      if (!isLoggedIn || !confirmed(text, review, cart, page))
        return {
          text: "No order submitted. Say “Review order” for a fresh confirmation.",
          actions: reviewSteps,
        };
      const order = await cart.placeOrder();
      return order
        ? {
            text: "Order placed successfully for " + money(order.totalAmount) + ". Pay on delivery.",
            actions: ["My orders"],
          }
        : {
            text: "I couldn't confirm placement. Check My Orders before trying again.",
            actions: ["My orders"],
          };
    }
    if (/^(cancel|stop|never mind|no|no thanks|forget it|stop listening|bye|goodbye)$/.test(text)) {
      gifts.current = null;
      return { text: "Stopped. Your cart is unchanged.", actions: starters };
    }
    if (!text || /^(hello|hi|hey|help|are you there|how are you|can you hear me|what can you do)$/.test(text))
      return { text: "Hi, I’m Easy! How can I help you today?", actions: starters };
    if (/\b(password|otp|cvv|card number|pin code)\b|@|\d{9,}/.test(text))
      return { text: "Please keep personal details out of chat. Use the secure forms on the page." };
    if (/\b(don't|do not|cancel|not now|never)\b/.test(text)) {
      const filter = giftRequest(text, gifts.current);
      if (gifts.current && filter && /^i don't want /.test(text) && filter.excluded.length)
        return showGifts(filter, input, ai, signal);
      return { text: "I’ll leave things as they are.", actions: starters };
    }
    if (/^(go (back )?home|home page|open home)$/.test(text)) {
      gifts.current = null;
      go("/");
      return { text: "You're back home.", actions: starters };
    }
    if (/\b(my orders|order history|track (my )?order)\b/.test(text)) {
      if (!isLoggedIn) return signIn();
      go("/orders");
      return { text: "Here are your orders." };
    }
    if (
      /\b(check ?out|place (my |the |an )?order|review (my |the )?order|cash on delivery|pay on delivery|cod|address)\b/.test(
        text,
      )
    )
      return checkout(text);
    const add = /^(?:can you |could you )?(?:add|put)\b/.test(text);
    const remove = /^remove\b/.test(text);
    if (!add && !remove && /\b(cart|basket)\b/.test(text)) {
      if (!isLoggedIn) return signIn();
      go("/cart");
      if (cart.direct) return inCart.length
        ? { text: "Here’s your saved cart.", actions: ["Checkout"] }
        : { text: "Your saved cart is empty.", actions: starters };
      return cart.itemCount
        ? {
            text:
              "Your cart has " +
              cart.itemCount +
              (cart.itemCount === 1 ? " item. Total " : " items. Total ") +
              money(cart.total) +
              ".",
            actions: ["Checkout"],
          }
        : { text: "Your cart is empty.", actions: starters };
    }
    if (loading || error)
      return {
        text: loading
          ? "The catalog is loading. Try again in a moment."
          : "I can’t reach the catalog. Check the EasyKart server.",
      };

    const results = visibleItems();
    const current = results.length === 1 && results[0];
    if (buying) {
      if (page === "/checkout") return checkout(text);
      if (!current || page === "/cart")
        return { text: "Which product would you like? Open one first, then say “Buy now”." };
      if (!isLoggedIn) return {
        text: "Sign in to continue. When the product opens again, say “Buy now”.",
        login: "/product/" + current.slug,
      };
      if (!cart.buyNow(current)) return { text: "That quantity isn’t available. Check the stock and try again." };
      gifts.current = null;
      return {
        text: "Checkout is open for " + (cart.quantity === 1 ? "" : cart.quantity + " × ") + current.name +
          ". Choose your delivery address, then say “Review order”.",
        actions: checkoutSteps,
      };
    }
    const wantsPhone = /\b(?:smartphones?|phones?|mobiles?|iphones?|handsets?)\b/.test(text);
    const gift =
      wantsPhone && !/\b(?:gift|gifts|birthday|present|anniversary)\b/.test(text)
        ? null
        : giftRequest(text, gifts.current);
    if (gift) {
      if (results.length && /\b(of these|of those|among these|from these)\b/.test(text)) {
        gift.scope = results.map((p) => p.slug);
      }
      return showGifts(gift, input, ai, signal);
    }
    const scope = remove ? inCart : results;
    const pointer =
      /\b(it|this|that|these|cheapest|last|lowest|top rated|best rated)\b/.test(text) ||
      position(text) !== null;
    const { matches, words, max, exclusive, title, detail, related, hasItems } = findItems(
      text,
      remove ? inCart : products,
      scope,
    );
    const direct =
      pointer &&
      (position(text) !== null ||
        /^(it|this|that|this product|this item|this phone|that phone|last|last item|lowest)$/.test(words));
    const within = matches.filter((p) => scope.some((entry) => entry._id === p._id));
    const options = direct ? scope : within.length ? within : matches;
    const addCurrent = add && /^(?:add|put) (?:to |in )?(?:my )?cart$/.test(text) && current;
    const item = addCurrent || selection(text, options);
    if (add || remove) {
      if (!isLoggedIn) return signIn(item);
      if (remove && !inCart.length) return { text: "Your cart is empty.", actions: starters };
      if (!item || (!addCurrent && ((related && !direct) || (!words && !pointer))))
        return { text: "Which item? Give its name or open a product first." };
      if (remove) {
        const row = cart.basket.find((i) => i.product?._id === item._id);
        const done = row && (await cart.removeFromCart(row._id));
        return {
          text: done ? "Removed " + item.name + " from your cart." : "I couldn’t remove that item.",
          actions: ["Show my cart"],
        };
      }
      if (item.stock <= 0) return { text: "That product is sold out." };
      const done = await cart.addToCart({ ...item, quantity: cart.quantity });
      return {
        text: done
          ? "Added " + item.name + ". Say “Checkout” when you’re ready."
          : "I couldn't add that. Check stock and your cart.",
        actions: ["Show my cart", "Checkout"],
      };
    }
    if (
      (/^open |^select |^view /.test(text) || pointer) &&
      item &&
      !Number.isFinite(max) &&
      !/\b(compare|why|better|how|tell)\b/.test(text)
    )
      return openProduct(item);
    if (position(text) !== null && !item)
      return { text: "I can’t see that option. Choose a number from the results." };
    if (current && /^(tell me more|details|specifications|price|how much.*)$/.test(text))
      return {
        text:
          current.name +
          " costs " +
          money(current.price) +
          ". " +
          (current.highlights?.slice(0, 3).join(", ") || current.description),
        actions: ["Buy now", "Add it to cart"],
      };

    if (!matches.length && hasItems && Number.isFinite(max))
      return {
        text:
          "I couldn’t find an in-stock option " +
          (exclusive ? "under " : "up to ") +
          money(max) +
          ". Would you like to try a different budget?",
        actions: starters,
      };
    if (
      ai &&
      isLoggedIn &&
      !detail &&
      !Number.isFinite(max) &&
      (!matches.length || /\b(best|suggest|compare|which|recommend|better|why|should|gift|worth)\b/.test(text))
    ) {
      try {
        const { data } = await API.post(
          "/assistant",
          { question: input, context: results.slice(0, 8).map((p) => p.slug) },
          { signal, timeout: 18000 },
        );
        if (signal.aborted) return;
        const picks = data.slugs.map((s) => products.find((p) => p.slug === s)).filter(Boolean);
        gifts.current = null;
        if (picks.length || !matches.length) return show(picks, "Easy’s picks", data.answer);
      } catch {
        if (signal.aborted) return;
        // A provider outage should not prevent a local catalog search.
      }
    }
    if (/^compare/.test(text) && results.length > 1)
      return {
        text: results
          .slice(0, 3)
          .map((p) => p.name + " costs " + money(p.price) + " and is rated " + p.rating + " out of 5.")
          .join(" "),
        actions: ["Open the cheapest"],
      };
    gifts.current = null;
    const budget = Number.isFinite(max) ? (exclusive ? "under " : "up to ") + money(max) : "";
    const phones =
      title === "Smartphones" ||
      (matches.length && !words && matches.every((p) => /\b(iphone|smartphone|galaxy)\b/i.test(p.name)));
    const label = [phones ? "Smartphones" : title || words || "Your results", budget]
      .filter(Boolean)
      .join(" · ");
    if (phones && matches.length) {
      const first = matches[0];
      const summary =
        matches.length === 1
          ? first.name + " costs " + money(first.price) + "."
          : "I found " +
            matches.length +
            " smartphones" +
            (budget ? " " + budget : "") +
            ", starting at " +
            money(selection("cheapest", matches).price) +
            ".";
      const question =
        matches.length === 1
          ? "Would you like to open it?"
          : budget || detail
            ? "Which one would you like to see?"
            : "What’s your budget?";
      const result = show(matches, label, [summary, detail, question].filter(Boolean).join(" "));
      if (matches.length === 1) result.openSlug = first.slug;
      result.actions =
        matches.length === 1
          ? ["Open the first one", "Tell me more"]
          : [budget || detail ? "Open the first one" : "Under ₹25,000", "Best battery", "Compare"];
      return result;
    }
    if (related && matches.length) {
      const first = matches[0];
      const intro =
        matches.length === 1
          ? "One related option is the "
          : "I found " + matches.length + " related options. The ";
      const sentence =
        matches.length === 1
          ? intro + first.name + " for " + money(first.price) + "."
          : intro + first.name + " costs " + money(first.price) + ".";
      const answer = show(
        matches,
        label,
        sentence +
          (matches.length === 1 ? " Would you like me to open it?" : " Which one would you like to see?"),
      );
      if (matches.length === 1) answer.openSlug = first.slug;
      return answer;
    }
    if (!matches.length)
      return {
        text: "I’m not sure which product fits. What would you like to do with it? Try “listen to music” or “work out at home”.",
        actions: starters,
      };
    return show(matches, label);
  }

  return {
    run,
    review,
    resetGifts: () => {
      gifts.current = null;
    },
    address: cart.shippingAddress,
    clearReview: () => setPending(null),
    openProduct,
  };
}
