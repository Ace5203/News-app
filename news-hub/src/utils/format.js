export function formatDate(iso) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export const CATEGORY_STYLES = {
  Technology: "bg-blue-100 text-blue-700",
  Science: "bg-emerald-100 text-emerald-700",
  Health: "bg-rose-100 text-rose-700",
  Business: "bg-amber-100 text-amber-800",
  Design: "bg-violet-100 text-violet-700",
  Politics: "bg-indigo-100 text-indigo-700",
  Soccer: "bg-lime-100 text-lime-800",
  Entertainment: "bg-fuchsia-100 text-fuchsia-700",
  Travel: "bg-cyan-100 text-cyan-700",
  Education: "bg-teal-100 text-teal-700",
};

// Default image for each category (files live in public/images/)
export const CATEGORY_IMAGES = {
  Technology: "/images/technology.jpg",
  Science: "/images/science.jpg",
  Health: "/images/health.jpg",
  Business: "/images/business.jpg",
  Design: "/images/design.jpg",
  Politics: "/images/politics.jpg",
  Soccer: "/images/soccer.jpg",
  Entertainment: "/images/entertainment.jpg",
  Travel: "/images/travel.jpg",
  Education: "/images/education.jpg",
};