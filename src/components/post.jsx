import React, { useState, useEffect } from 'react';
import { apiUrl, assetUrl } from '../config/api';
import { sanitizeBlogHtml, stripHtmlToText } from '../utils/htmlSanitizer';

const DonationBlog = () => {
  const [donationData, setDonationData] = useState([]);
  const [filteredData, setFilteredData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedPost, setSelectedPost] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const openModal = (post) => {
    setSelectedPost(post);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedPost(null);
    setIsModalOpen(false);
  };

  useEffect(() => {
    const fetchDonationData = async () => {
      try {
        setLoading(true);
        const response = await fetch(apiUrl('/api/donation-sections'));
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        const sortedData = data.sort((a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
        );

        setDonationData(sortedData);
        setFilteredData(sortedData);
      } catch (error) {
        console.error('Error fetching blog posts:', error);
        setError('Failed to load blog posts');
      } finally {
        setLoading(false);
      }
    };
    
    fetchDonationData();
  }, []);

  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);

    if (query === '') {
      setFilteredData(donationData);
    } else {
      const filtered = donationData.filter(post => 
        post.header.toLowerCase().includes(query) || 
        stripHtmlToText(post.paragraph).toLowerCase().includes(query)
      );
      setFilteredData(filtered);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading blog posts...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 text-lg mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-amber-800 hover:bg-amber-900 text-white px-5 py-2.5 rounded-lg text-sm font-semibold"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-amber-800 mb-2">
              Parish News &amp; Reflections
            </span>
            <h1 className="text-4xl font-bold text-gray-900 mb-3">
              Parish Blog
            </h1>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto mb-6">
              Announcements, pastoral reflections, and community updates from St. Francis Parish
            </p>
            <div className="max-w-xl mx-auto">
              <input
                type="text"
                value={searchQuery}
                onChange={handleSearch}
                placeholder="Search blog posts..."
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-700 text-gray-700"
              />
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-16">
        {!filteredData || filteredData.length === 0 ? (
          <div className="text-center bg-white rounded-xl border border-gray-200 p-10 max-w-lg mx-auto">
            <p className="text-gray-700 text-lg font-medium">
              {searchQuery ? 'No blog posts match your search.' : 'No blog posts available yet.'}
            </p>
            <p className="text-gray-500 text-sm mt-2 mb-5">
              {searchQuery ? 'Try another search term or clear your search.' : 'Check back later for updates.'}
            </p>
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setFilteredData(donationData);
                }}
                className="px-4 py-2 rounded-lg bg-amber-800 text-white text-sm font-semibold hover:bg-amber-900 transition-colors"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredData.map((post) => {
            const activeImage = (post.images || []).find(img => img.isActive) || (post.images || [])[0];
            
            return (
              <article 
                key={post._id} 
                className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200 overflow-hidden"
              >
                <div className="relative h-48 bg-gray-100">
                  {activeImage ? (
                    <img 
                      src={assetUrl(activeImage.url)} 
                      alt={activeImage.alt || "Blog post image"}
                      className="w-full h-full object-cover object-top"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
                      <div className="text-center">
                        <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-2">
                          <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                        <span className="text-gray-400 text-sm">No image</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-3 line-clamp-2">
                    {post.header || "Parish Update"}
                  </h3>

                  <div className="flex items-center text-sm text-gray-500 mb-4">
                    <time dateTime={post.createdAt}>
                      {new Date(post.createdAt).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </time>
                  </div>

                  <p className="text-gray-700 text-sm leading-relaxed mb-6 line-clamp-3">
                    {stripHtmlToText(post.paragraph)}
                  </p>

                  <button 
                    onClick={() => openModal(post)}
                    className="text-amber-800 hover:text-amber-950 text-sm font-semibold uppercase tracking-wide transition-colors duration-200"
                  >
                    Read Full Post →
                  </button>
                </div>
              </article>
            );
          })}
        </div>
        )}
      </main>

      {isModalOpen && selectedPost && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b">
              <h2 className="text-2xl font-bold text-gray-900">
                {selectedPost.header || "Parish Update"}
              </h2>
              <button
                onClick={closeModal}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6">
              {(() => {
                const activeImage = selectedPost.images.find(img => img.isActive) || selectedPost.images[0];
                return activeImage ? (
                  <img 
                    src={assetUrl(activeImage.url)} 
                    alt={activeImage.alt || "Blog post image"}
                    className="w-full h-64 object-cover rounded-lg mb-6"
                  />
                ) : null;
              })()}

              <div className="text-sm text-gray-500 mb-4">
                <time dateTime={selectedPost.createdAt}>
                  {new Date(selectedPost.createdAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </time>
              </div>

              <div
                className="blog-rich-content prose prose-lg max-w-none"
                dangerouslySetInnerHTML={{
                  __html: sanitizeBlogHtml(
                    selectedPost.paragraph || 'No content available for this post.'
                  ),
                }}
              />
            </div>

            <div className="flex justify-end p-6 border-t">
              <button
                onClick={closeModal}
                className="bg-gray-500 hover:bg-gray-600 text-white px-4 py-2 rounded-md transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DonationBlog;