"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import {
  FiSearch,
  FiPlus,
  FiHeart,
  FiMessageCircle,
  FiShare2,
  FiUsers,
  FiTool,
  FiTrendingUp,
  FiClock,
  FiArrowRight,
  FiCheckCircle,
  FiStar,
  FiFilter,
  FiSend,
  FiShield,
  FiZap,
} from "react-icons/fi";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api-client";

const categories = [
  "All Discussions",
  "AC Repair",
  "Smartphone",
  "Laptop & PC",
  "Refrigerator",
  "Electrical",
  "General",
];

const avatarColors = [
  "bg-blue-100 text-blue-700",
  "bg-purple-100 text-purple-700",
  "bg-pink-100 text-pink-700",
  "bg-emerald-100 text-emerald-700",
  "bg-indigo-100 text-indigo-700",
];

function getInitials(name) {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) return "CM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getAvatarColor(name) {
  const text = String(name || "");
  let hash = 0;

  for (let index = 0; index < text.length; index += 1) {
    hash = (hash * 31 + text.charCodeAt(index)) % avatarColors.length;
  }

  return avatarColors[hash];
}

function normalizeRole(role) {
  const value = String(role || "").toLowerCase();

  if (value.includes("technician")) return "Verified Technician";
  if (value.includes("customer")) return "Customer";
  if (value.includes("admin")) return "Administrator";
  if (!value) return "Community Member";

  return value.charAt(0).toUpperCase() + value.slice(1);
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags.map((tag) => String(tag).trim()).filter(Boolean);
  }

  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean);
  }

  return [];
}

function normalizeComment(rawComment) {
  if (!rawComment || typeof rawComment !== "object") return null;

  const author =
    rawComment.author && typeof rawComment.author === "object"
      ? rawComment.author
      : rawComment.user && typeof rawComment.user === "object"
        ? rawComment.user
        : {};

  const name =
    rawComment.name || rawComment.userName || author.name || "Community Member";

  const role =
    rawComment.role || rawComment.userRole || author.role || "customer";

  const createdAt =
    rawComment.createdAt || rawComment.created_at || rawComment.date || null;

  return {
    id: String(
      rawComment._id || rawComment.id || `${name}-${createdAt || Date.now()}`,
    ),
    name,
    role: normalizeRole(role),
    avatar: getInitials(name),
    color: getAvatarColor(name),
    text:
      rawComment.text ||
      rawComment.comment ||
      rawComment.content ||
      rawComment.description ||
      "",
    time: formatRelativeTime(createdAt),
  };
}

function formatRelativeTime(value) {
  if (!value) return "Just now";

  const date = value instanceof Date ? value : new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  const diff = Date.now() - date.getTime();

  if (diff < 60 * 1000) return "Just now";

  const minutes = Math.floor(diff / (60 * 1000));

  if (minutes < 60) {
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }

  const hours = Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }

  const days = Math.floor(hours / 24);

  if (days < 7) {
    return `${days} day${days === 1 ? "" : "s"} ago`;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function normalizePost(rawPost) {
  if (!rawPost || typeof rawPost !== "object") return null;

  const author =
    rawPost.author && typeof rawPost.author === "object"
      ? rawPost.author
      : rawPost.user && typeof rawPost.user === "object"
        ? rawPost.user
        : {};

  const name =
    rawPost.name ||
    rawPost.authorName ||
    author.name ||
    rawPost.userName ||
    "Community Member";

  const role =
    rawPost.role ||
    rawPost.authorRole ||
    author.role ||
    rawPost.userRole ||
    "customer";

  const image =
    rawPost.image ||
    rawPost.authorImage ||
    author.image ||
    rawPost.userImage ||
    rawPost.profileImage ||
    "";

  const createdAt =
    rawPost.createdAt || rawPost.created_at || rawPost.date || null;

  const likes = Array.isArray(rawPost.likes)
    ? rawPost.likes.length
    : Number(rawPost.likes) || 0;

  const commentList = Array.isArray(rawPost.comments)
    ? rawPost.comments.map(normalizeComment).filter(Boolean)
    : [];

  const comments = Array.isArray(rawPost.comments)
    ? rawPost.comments.length
    : Number(rawPost.comments) || 0;

  return {
    id: String(
      rawPost._id || rawPost.id || `${name}-${createdAt || Date.now()}`,
    ),
    userId: rawPost.userId,
    name,
    role: normalizeRole(role),
    category: rawPost.category || "General",
    time: rawPost.time || formatRelativeTime(createdAt),
    title: rawPost.title || "Untitled discussion",
    description: rawPost.description || rawPost.content || "",
    avatar: getInitials(name),
    color: rawPost.color || getAvatarColor(name),
    image,
    likes,
    comments,
    commentList,
    tags: normalizeTags(rawPost.tags),
    liked: Boolean(rawPost.liked),
    featured: Boolean(rawPost.featured || rawPost.isFeatured),
  };
}

const trendingTopics = [
  { name: "AC Cooling Problems", posts: "128 discussions" },
  { name: "Laptop Maintenance", posts: "96 discussions" },
  { name: "Smartphone Battery", posts: "84 discussions" },
  { name: "Home Electrical Safety", posts: "62 discussions" },
];

export default function CommunityPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user ?? null;

  const [posts, setPosts] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All Discussions");
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [newPost, setNewPost] = useState("");
  const [postTitle, setPostTitle] = useState("");
  const [postTags, setPostTags] = useState("");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [reactingId, setReactingId] = useState(null);
  const [openCommentsId, setOpenCommentsId] = useState(null);
  const [commentDraft, setCommentDraft] = useState("");
  const [commenting, setCommenting] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadPosts() {
      setLoading(true);
      setLoadError(false);

      try {
        const data = await apiRequest("/api/community/posts");

        const list = Array.isArray(data)
          ? data
          : Array.isArray(data?.posts)
            ? data.posts
            : Array.isArray(data?.data)
              ? data.data
              : [];

        if (!cancelled) {
          setPosts(list.map(normalizePost).filter(Boolean));
        }
      } catch (error) {
        if (!cancelled) {
          setLoadError(true);
          toast.error(error.message || "Unable to load community discussions.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadPosts();

    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const filteredPosts = useMemo(() => {
    let result = posts.filter((post) => {
      const matchesCategory =
        activeCategory === "All Discussions" ||
        post.category === activeCategory;

      const searchText = search.toLowerCase();

      const matchesSearch =
        post.title.toLowerCase().includes(searchText) ||
        post.description.toLowerCase().includes(searchText) ||
        post.name.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });

    if (sortBy === "popular") {
      result = [...result].sort((a, b) => b.likes - a.likes);
    }

    return result;
  }, [posts, activeCategory, search, sortBy]);

  const handleLike = async (post) => {
    if (isPending || reactingId) return;

    if (!user) {
      router.push("/sign-in");
      return;
    }

    const wasLiked = post.liked;
    const previousLikes = post.likes;

    setReactingId(post.id);
    setPosts((previousPosts) =>
      previousPosts.map((item) =>
        item.id === post.id
          ? {
              ...item,
              liked: !wasLiked,
              likes: Math.max(0, item.likes + (wasLiked ? -1 : 1)),
            }
          : item,
      ),
    );

    try {
      const data = await apiRequest(`/api/community/posts/${post.id}/react`, {
        method: "POST",
      });

      const liked = typeof data?.liked === "boolean" ? data.liked : !wasLiked;
      const likes = Array.isArray(data?.likes)
        ? data.likes.length
        : previousLikes + (wasLiked ? -1 : 1);

      setPosts((previousPosts) =>
        previousPosts.map((item) =>
          item.id === post.id
            ? { ...item, liked, likes: Math.max(0, likes) }
            : item,
        ),
      );
    } catch (error) {
      setPosts((previousPosts) =>
        previousPosts.map((item) =>
          item.id === post.id
            ? { ...item, liked: wasLiked, likes: previousLikes }
            : item,
        ),
      );

      if (error.status === 401) {
        router.push("/sign-in");
        return;
      }

      toast.error(error.message || "Unable to update your reaction.");
    } finally {
      setReactingId(null);
    }
  };

  const handleComment = async (event, post) => {
    event.preventDefault();

    const text = commentDraft.trim();

    if (!text || commenting || isPending) return;

    if (!user) {
      router.push("/sign-in");
      return;
    }

    setCommenting(true);

    try {
      const data = await apiRequest(
        `/api/community/posts/${post.id}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // `content` mirrors `text` because the comments API accepts either field name.
          body: JSON.stringify({ text, content: text }),
        },
      );

      const rawComment = data?.comment ?? data?.data ?? null;

      const created = normalizeComment({
        name: user.name,
        role: user.role,
        text,
        createdAt: new Date().toISOString(),
        ...(rawComment && typeof rawComment === "object" ? rawComment : {}),
      });

      setPosts((previousPosts) =>
        previousPosts.map((item) => {
          if (item.id !== post.id) return item;

          const serverComments = Array.isArray(data?.comments)
            ? data.comments.map(normalizeComment).filter(Boolean)
            : null;

          return {
            ...item,
            commentList:
              serverComments ??
              (created ? [...item.commentList, created] : item.commentList),
            comments: serverComments
              ? serverComments.length
              : item.comments + (created ? 1 : 0),
          };
        }),
      );

      setCommentDraft("");
      toast.success("Comment posted successfully.");
    } catch (error) {
      if (error.status === 401) {
        router.push("/sign-in");
        return;
      }

      toast.error(error.message || "Unable to post your comment.");
    } finally {
      setCommenting(false);
    }
  };

  const handlePost = async (e) => {
    e.preventDefault();

    const title = postTitle.trim();
    const description = newPost.trim();

    if (!title || !description || submitting) return;

    if (isPending) return;

    if (!user) {
      router.push("/sign-in");
      return;
    }

    const role = String(user.role || "customer").toLowerCase();

    if (role !== "customer" && role !== "technician" && role !== "admin") {
      toast.error("You are not allowed to create discussions.");
      return;
    }

    const category =
      activeCategory === "All Discussions" ? "General" : activeCategory;
    const tags = normalizeTags(postTags).slice(0, 5);

    setSubmitting(true);

    try {
      const data = await apiRequest("/api/community/posts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title,
          description,
          category,
          tags,
        }),
      });

      const createdPost = data?.post ?? data?.data ?? data;
      const created = normalizePost({
        name: user.name,
        role,
        image: user.image,
        title,
        description,
        category,
        tags,
        createdAt: new Date().toISOString(),
        ...(createdPost && typeof createdPost === "object" ? createdPost : {}),
      });

      if (created) {
        setPosts((previousPosts) => [created, ...previousPosts]);
      }

      setPostTitle("");
      setNewPost("");
      setPostTags("");
      setActiveCategory("All Discussions");
      setSortBy("latest");
      toast.success("Discussion published successfully.");
    } catch (error) {
      if (error.status === 401) {
        router.push("/sign-in");
        return;
      }

      toast.error(error.message || "Unable to publish your discussion.");
    } finally {
      setSubmitting(false);
    }
  };


const handleDelete = async (postId) => {
  try {
    await apiRequest(`/api/community/posts/${postId}`, {
      method: "DELETE",
    });

    setPosts((prev) =>
      prev.filter((post) => String(post.id) !== String(postId))
    );

    toast.success("Post deleted successfully.");
  } catch (error) {
    console.error("Delete error:", error);
    toast.error(error.message || "Failed to delete post.");
  }
};

  return (
    <main className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-blue-700 via-blue-600 to-indigo-700 px-4 py-16 sm:py-20">
        <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-28 -right-20 h-80 w-80 rounded-full bg-indigo-300/20 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm font-medium text-blue-50">
                <FiUsers />
                FixMate Community
              </span>

              <h1 className="mt-6 text-4xl font-extrabold leading-tight text-white sm:text-5xl lg:text-6xl">
                Connect. Share.
                <span className="block text-blue-200">Fix Together.</span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
                Join a helpful community of customers and expert technicians.
                Ask questions, share knowledge, discover solutions and make
                everyday repairs easier.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#discussions"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-bold text-blue-700 transition hover:-translate-y-1 hover:bg-blue-50"
                >
                  Explore Discussions
                  <FiArrowRight />
                </a>

                <Link
                  href="/sign-up"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-6 py-3 font-bold text-white transition hover:bg-white/20"
                >
                  Join Community
                  <FiUsers />
                </Link>
              </div>

              <div className="mt-9 flex flex-wrap gap-8">
                <div>
                  <h3 className="text-2xl font-extrabold text-white">2.5K+</h3>
                  <p className="mt-1 text-xs text-blue-200">
                    Community Members
                  </p>
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-white">850+</h3>
                  <p className="mt-1 text-xs text-blue-200">Discussions</p>
                </div>
                <div>
                  <h3 className="text-2xl font-extrabold text-white">150+</h3>
                  <p className="mt-1 text-xs text-blue-200">
                    Expert Technicians
                  </p>
                </div>
              </div>
            </div>

            {/* Hero Illustration */}
            <div className="relative hidden lg:flex justify-center">
              <div className="relative flex h-80 w-80 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm">
                <div className="absolute inset-6 rounded-full border border-dashed border-white/30 animate-spin [animation-duration:30s]" />
                <div className="flex h-52 w-52 flex-col items-center justify-center rounded-[2.5rem] bg-white text-center shadow-2xl">
                  <h3 className="mt-3 text-xl font-extrabold text-blue-700">
                    FixMate
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">Better Together</p>
                </div>

                <div className="absolute -right-5 top-10 rounded-2xl bg-white p-4 shadow-xl">
                  <FiMessageCircle size={26} className="text-blue-600" />
                </div>
                <div className="absolute -bottom-3 left-2 rounded-2xl bg-white p-4 shadow-xl">
                  <FiHeart size={25} className="text-rose-500" />
                </div>
                <div className="absolute -left-7 top-24 rounded-2xl bg-white p-4 shadow-xl">
                  <FiUsers size={25} className="text-indigo-600" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Community Content */}
      <section id="discussions" className="mx-auto max-w-7xl px-4 py-12">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <span className="text-sm font-bold uppercase tracking-wider text-blue-600">
              Community Hub
            </span>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Explore Discussions
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Discover helpful conversations from our community.
            </p>
          </div>

          <a
            href="#create-post"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
          >
            <FiPlus size={19} />
            Create Discussion
          </a>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Discussion Feed */}
          <div className="min-w-0 space-y-6 lg:col-span-8">
            {/* Create Post */}
            <form
              id="create-post"
              onSubmit={handlePost}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-center gap-3">
                <div>
                  <h3 className="font-bold text-slate-800">
                    Start a Discussion
                  </h3>
                  <p className="text-xs text-slate-500">
                    Share your question or experience
                  </p>
                </div>
              </div>

              <input
                type="text"
                value={postTitle}
                onChange={(e) => setPostTitle(e.target.value)}
                placeholder="Give your discussion a title..."
                className="mt-5 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                maxLength={100}
              />

              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="What's on your mind? Ask a question, share a repair tip..."
                rows={3}
                className="mt-3 w-full resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                maxLength={1000}
              />

              <input
                type="text"
                value={postTags}
                onChange={(e) => setPostTags(e.target.value)}
                placeholder="Tags, comma separated (optional)  e.g. AC, Cooling"
                className="mt-3 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                maxLength={200}
              />

              <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <span className="text-xs text-slate-400">
                  {isPending
                    ? "Checking your session..."
                    : user
                      ? "Be kind and helpful to everyone"
                      : "Sign in to share your question or experience."}
                </span>

                <button
                  type="submit"
                  disabled={!postTitle.trim() || !newPost.trim() || submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <FiSend />
                  {submitting ? "Publishing..." : "Publish Post"}
                </button>
              </div>
            </form>

            {/* Search and Sort */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <div className="relative flex-1">
                <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search discussions..."
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>

              <div className="relative">
                <FiFilter className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-8 text-sm font-medium text-slate-600 outline-none focus:border-blue-500 sm:w-44"
                >
                  <option value="latest">Latest Posts</option>
                  <option value="popular">Most Popular</option>
                </select>
              </div>
            </div>

            {/* Categories */}
            <div className="flex gap-2 overflow-x-auto pb-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => setActiveCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    activeCategory === category
                      ? "bg-blue-600 text-white shadow-md shadow-blue-200"
                      : "border border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:text-blue-600"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Post List */}
            <div className="space-y-5">
              {loading ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                    <FiClock size={28} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-800">
                    Loading Discussions
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Fetching the latest conversations from the community.
                  </p>
                </div>
              ) : filteredPosts.length > 0 ? (
                filteredPosts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                  >
                    {/* Post Header */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {post.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={post.image}
                            alt={post.name}
                            referrerPolicy="no-referrer"
                            className="h-12 w-12 shrink-0 rounded-full object-cover"
                          />
                        ) : (
                          <div
                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-extrabold ${post.color}`}
                          >
                            {post.avatar}
                          </div>
                        )}

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-slate-800">
                              {post.name}
                            </h3>
                            {post.role === "Verified Technician" && (
                              <FiCheckCircle
                                className="text-blue-500"
                                title="Verified Technician"
                              />
                            )}
                          </div>
                          <p className="mt-1 text-xs text-slate-400">
                            {post.role} Â· {post.time}
                          </p>
                        </div>
                      </div>

                      {post.featured && (
                        <span className="flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-600">
                          <FiStar size={13} />
                          Featured
                        </span>
                      )}

                      {(String(post.userId) === String(user?.id) ||
                        user?.role === "admin") && (
                        <button
                          onClick={() => handleDelete(post.id)}
                          className="text-sm font-semibold text-red-500 hover:text-red-700"
                        >
                          Delete
                        </button>
                      )}
                    </div>

                    {/* Post Content */}
                    <div className="mt-5">
                      <span className="inline-flex rounded-md bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-600">
                        {post.category}
                      </span>

                      <h2 className="mt-3 text-lg font-bold leading-snug text-slate-800 transition hover:text-blue-600">
                        {post.title}
                      </h2>

                      <p className="mt-3 text-sm leading-7 text-slate-500">
                        {post.description}
                      </p>

                      {post.tags.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {post.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-slate-100 px-3 py-1 text-xs text-slate-500"
                            >
                              #{tag.replaceAll(" ", "")}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Post Actions */}
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                      <div className="flex items-center gap-5">
                        <button
                          onClick={() => handleLike(post)}
                          disabled={reactingId === post.id}
                          className={`inline-flex items-center gap-2 text-sm font-semibold transition disabled:cursor-wait ${
                            post.liked
                              ? "text-rose-500"
                              : "text-slate-500 hover:text-rose-500"
                          }`}
                        >
                          <FiHeart
                            size={18}
                            className={post.liked ? "fill-current" : ""}
                          />
                          {post.likes}
                        </button>

                        <button
                          onClick={() => {
                            setCommentDraft("");
                            setOpenCommentsId((current) =>
                              current === post.id ? null : post.id,
                            );
                          }}
                          aria-expanded={openCommentsId === post.id}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                        >
                          <FiMessageCircle size={18} />
                          {post.comments}
                        </button>

                        <button
                          onClick={() => {
                            if (navigator.share) {
                              navigator.share({
                                title: post.title,
                                text: post.description,
                                url: window.location.href,
                              });
                            } else {
                              navigator.clipboard?.writeText(
                                `${post.title} - ${window.location.href}`,
                              );
                            }
                          }}
                          className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-blue-600"
                        >
                          <FiShare2 size={17} />
                          <span className="hidden sm:inline">Share</span>
                        </button>
                      </div>

                      <span className="text-xs font-medium text-slate-400">
                        Community Post
                      </span>
                    </div>

                    {/* Comments */}
                    {openCommentsId === post.id && (
                      <div className="mt-4 border-t border-slate-100 pt-4">
                        {post.commentList.length > 0 ? (
                          <ul className="space-y-3">
                            {post.commentList.map((comment) => (
                              <li key={comment.id} className="flex gap-3">
                                <div
                                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${comment.color}`}
                                >
                                  {comment.avatar}
                                </div>
                                <div className="min-w-0 rounded-xl bg-slate-50 px-4 py-3">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-bold text-slate-800">
                                      {comment.name}
                                    </span>
                                    <span className="text-xs text-slate-400">
                                      {comment.role} Â· {comment.time}
                                    </span>
                                  </div>
                                  <p className="mt-1 whitespace-pre-line break-words text-sm leading-6 text-slate-600">
                                    {comment.text}
                                  </p>
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <p className="text-sm text-slate-400">
                            No comments yet. Start the conversation.
                          </p>
                        )}

                        <form
                          onSubmit={(event) => handleComment(event, post)}
                          className="mt-4 flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={commentDraft}
                            onChange={(e) => setCommentDraft(e.target.value)}
                            placeholder={
                              user
                                ? "Write a comment..."
                                : "Sign in to join the conversation."
                            }
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-50"
                            maxLength={500}
                          />
                          <button
                            type="submit"
                            disabled={!commentDraft.trim() || commenting}
                            className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            <FiSend size={16} />
                            <span className="hidden sm:inline">
                              {commenting ? "Posting..." : "Post"}
                            </span>
                          </button>
                        </form>
                      </div>
                    )}
                  </article>
                ))
              ) : loadError ? (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-rose-500">
                    <FiClock size={28} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-800">
                    Couldn&apos;t Load Discussions
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    Something went wrong while fetching community posts.
                  </p>
                  <button
                    onClick={() => setReloadKey((key) => key + 1)}
                    className="mt-5 text-sm font-bold text-blue-600 hover:text-blue-800"
                  >
                    Try Again
                  </button>
                </div>
              ) : (
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-500">
                    <FiSearch size={28} />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-800">
                    No Discussions Found
                  </h3>
                  <p className="mt-2 text-sm text-slate-500">
                    {posts.length === 0
                      ? "Be the first to start a conversation with the community."
                      : "Try another search or select a different category."}
                  </p>
                  {posts.length > 0 && (
                    <button
                      onClick={() => {
                        setSearch("");
                        setActiveCategory("All Discussions");
                      }}
                      className="mt-5 text-sm font-bold text-blue-600 hover:text-blue-800"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="space-y-6 lg:col-span-4">
            {/* Community Card */}
            <div className="overflow-hidden rounded-2xl border border-blue-100 bg-white shadow-sm">
              <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/15">
                  <FiUsers size={25} />
                </div>
                <h3 className="mt-4 text-xl font-extrabold">
                  Welcome to FixMate!
                </h3>
                <p className="mt-2 text-sm leading-6 text-blue-100">
                  A friendly space to learn, share and solve repair problems
                  together.
                </p>
              </div>

              <div className="p-5">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Community Members</span>
                  <span className="font-extrabold text-slate-800">2,500+</span>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm">
                  <span className="text-slate-500">Expert Technicians</span>
                  <span className="font-extrabold text-slate-800">150+</span>
                </div>

                <Link
                  href="/sign-up"
                  className="mt-5 flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-blue-700"
                >
                  Join Our Community
                  <FiArrowRight />
                </Link>
              </div>
            </div>

            {/* Trending Topics */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <FiTrendingUp className="text-blue-600" size={20} />
                <h3 className="font-bold text-slate-800">Trending Topics</h3>
              </div>

              <div className="mt-5 space-y-4">
                {trendingTopics.map((topic, index) => (
                  <div key={topic.name} className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-extrabold text-blue-600">
                      {index + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-700">
                        {topic.name}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {topic.posts}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Technician Tips */}
            <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-emerald-50 to-white p-5">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                <FiTool size={22} />
              </div>

              <h3 className="mt-4 font-bold text-slate-800">
                Are You a Technician?
              </h3>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Share your professional knowledge and help people solve their
                everyday repair problems.
              </p>

              <Link
                href="/sign-up"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-emerald-700 hover:text-emerald-800"
              >
                Become a Contributor
                <FiArrowRight />
              </Link>
            </div>

            {/* Community Guidelines */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <FiShield className="text-blue-600" size={20} />
                <h3 className="font-bold text-slate-800">
                  Community Guidelines
                </h3>
              </div>

              <ul className="mt-4 space-y-3 text-sm text-slate-500">
                <li className="flex gap-2">
                  <FiCheckCircle className="mt-0.5 shrink-0 text-emerald-500" />
                  Be respectful to everyone.
                </li>
                <li className="flex gap-2">
                  <FiCheckCircle className="mt-0.5 shrink-0 text-emerald-500" />
                  Share helpful and accurate information.
                </li>
                <li className="flex gap-2">
                  <FiCheckCircle className="mt-0.5 shrink-0 text-emerald-500" />
                  Avoid spam and misleading content.
                </li>
                <li className="flex gap-2">
                  <FiCheckCircle className="mt-0.5 shrink-0 text-emerald-500" />
                  Keep conversations friendly.
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-4 pb-16">
        <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-gradient-to-r from-blue-700 to-indigo-700 px-6 py-12 text-center sm:px-12">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15 text-white">
            <FiZap size={28} />
          </div>

          <h2 className="mt-5 text-2xl font-extrabold text-white sm:text-3xl">
            Every Repair Starts With a Solution
          </h2>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-blue-100">
            Be part of a community where knowledge is shared, problems are
            solved and everyone helps each other.
          </p>

          <Link
            href="/sign-up"
            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-3.5 font-bold text-blue-700 transition hover:-translate-y-1 hover:bg-blue-50"
          >
            Join FixMate Today
            <FiArrowRight />
          </Link>
        </div>
      </section>
    </main>
  );
}
