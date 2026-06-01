import { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

interface Post {
  _id: string;
  title: string;
  slug: string;
  content: string;
  coverImage: string | null;
  author: { name: string; _id: string };
  createdAt: string;
}

export default function PostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const response = await api.get(`/posts/${slug}`);
        setPost(response.data.post);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to load post");
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPost();
    }
  }, [slug]);

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this post?")) {
      return;
    }

    try {
      await api.delete(`/posts/${slug}`);
      navigate("/");
    } catch (err: any) {
      alert(err.response?.data?.message || "Failed to delete post");
    }
  };

  const isAuthor = user && post && user.id === post.author._id;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Post not found
          </h2>
          <Link to="/" className="text-indigo-600 hover:text-indigo-500">
            Back to home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <Link to="/" className="text-xl font-bold text-indigo-600">
              DevBlog
            </Link>
            {isAuthor && (
              <div className="flex space-x-4">
                <Link
                  to={`/edit/${post.slug}`}
                  className="text-sm font-medium text-gray-700 hover:text-gray-900"
                >
                  Edit
                </Link>
                <button
                  onClick={handleDelete}
                  className="text-sm font-medium text-red-600 hover:text-red-500"
                >
                  Delete
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      <article className="max-w-3xl mx-auto py-12 px-4 sm:px-6">
        {post.coverImage && (
          <img
            src={post.coverImage}
            alt={post.title}
            className="w-full h-64 object-cover rounded-lg mb-8"
          />
        )}

        <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>

        <div className="flex items-center text-sm text-gray-500 mb-8">
          <span>{post.author.name}</span>
          <span className="mx-2">·</span>
          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
        </div>

        <div className="prose prose-indigo max-w-none">
          <ReactMarkdown>{post.content}</ReactMarkdown>
        </div>
      </article>
    </div>
  );
}
