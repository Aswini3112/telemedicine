import React from 'react';
import { motion } from 'motion/react';

const PastelColorShowcase = () => {
  const colorCategories = [
    {
      title: 'Soft Blues & Greens',
      colors: [
        { name: 'Sky Blue', hex: '#B8E6F7', class: 'bg-sky-blue' },
        { name: 'Mint', hex: '#B5F7D0', class: 'bg-mint' },
        { name: 'Sage', hex: '#C8E6C9', class: 'bg-sage' },
        { name: 'Aqua', hex: '#A8E6CF', class: 'bg-aqua' },
        { name: 'Teal', hex: '#7FCDCD', class: 'bg-teal' }
      ]
    },
    {
      title: 'Soft Pinks & Purples',
      colors: [
        { name: 'Rose', hex: '#FFD6E8', class: 'bg-rose' },
        { name: 'Lavender', hex: '#E6E6FA', class: 'bg-lavender' },
        { name: 'Lilac', hex: '#D8BFD8', class: 'bg-lilac' },
        { name: 'Plum', hex: '#E6B8EA', class: 'bg-plum' },
        { name: 'Mauve', hex: '#E0BBE4', class: 'bg-mauve' }
      ]
    },
    {
      title: 'Warm Pastels',
      colors: [
        { name: 'Peach', hex: '#FFDAB9', class: 'bg-peach' },
        { name: 'Coral', hex: '#FFB6C1', class: 'bg-coral' },
        { name: 'Salmon', hex: '#FFA07A', class: 'bg-salmon' },
        { name: 'Apricot', hex: '#FFD8BE', class: 'bg-apricot' },
        { name: 'Melon', hex: '#FFB347', class: 'bg-melon' }
      ]
    },
    {
      title: 'Neutral Pastels',
      colors: [
        { name: 'Cream', hex: '#FFF8DC', class: 'bg-cream' },
        { name: 'Ivory', hex: '#FFFFF0', class: 'bg-ivory' },
        { name: 'Pearl', hex: '#F8F8FF', class: 'bg-pearl' },
        { name: 'Cloud', hex: '#F0F8FF', class: 'bg-cloud' },
        { name: 'Fog', hex: '#E6E6FA', class: 'bg-fog' }
      ]
    },
    {
      title: 'Soft Yellows & Oranges',
      colors: [
        { name: 'Lemon', hex: '#FFF9C4', class: 'bg-lemon' },
        { name: 'Butter', hex: '#FFFACD', class: 'bg-butter' },
        { name: 'Honey', hex: '#F0E68C', class: 'bg-honey' },
        { name: 'Gold', hex: '#FFD700', class: 'bg-gold' },
        { name: 'Amber', hex: '#FFD8A9', class: 'bg-amber' }
      ]
    },
    {
      title: 'Darker Pastels',
      colors: [
        { name: 'Navy', hex: '#6B7AA1', class: 'bg-navy' },
        { name: 'Forest', hex: '#5A7247', class: 'bg-forest' },
        { name: 'Burgundy', hex: '#9C4A7C', class: 'bg-burgundy' },
        { name: 'Charcoal', hex: '#696969', class: 'bg-charcoal' },
        { name: 'Stone', hex: '#918E8E', class: 'bg-stone' }
      ]
    }
  ];

  return (
    <div className="min-h-screen pastel-bg-main p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold pastel-heading mb-4">
            🎨 Pastel Color Palette Showcase
          </h1>
          <p className="pastel-subheading text-lg">
            30+ Beautiful Pastel Colors for Your Telemedicine App
          </p>
        </motion.div>

        {/* Color Categories */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {colorCategories.map((category, categoryIndex) => (
            <motion.div
              key={category.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: categoryIndex * 0.1 }}
              className="pastel-dashboard-card"
            >
              <h3 className="pastel-heading text-xl font-semibold mb-4">
                {category.title}
              </h3>
              <div className="space-y-3">
                {category.colors.map((color, colorIndex) => (
                  <motion.div
                    key={color.name}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: categoryIndex * 0.1 + colorIndex * 0.05 }}
                    className="flex items-center space-x-3 p-3 rounded-lg hover:bg-white/50 transition-colors"
                  >
                    <div
                      className="w-12 h-12 rounded-lg shadow-md border-2 border-white/50"
                      style={{ backgroundColor: color.hex }}
                    />
                    <div className="flex-1">
                      <div className="font-medium pastel-body">{color.name}</div>
                      <div className="text-sm pastel-subheading font-mono">{color.hex}</div>
                    </div>
                    <div className="text-xs pastel-subheading bg-white/70 px-2 py-1 rounded">
                      {color.class}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Gradient Showcase */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-12 pastel-dashboard-card"
        >
          <h3 className="pastel-heading text-2xl font-semibold mb-6">
            🌈 Beautiful Gradients
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="h-24 rounded-xl pastel-bg-primary flex items-center justify-center text-navy font-medium shadow-lg">
              Ocean Breeze
            </div>
            <div className="h-24 rounded-xl pastel-bg-secondary flex items-center justify-center text-burgundy font-medium shadow-lg">
              Garden Bloom
            </div>
            <div className="h-24 rounded-xl pastel-bg-accent flex items-center justify-center text-forest font-medium shadow-lg">
              Sunset Glow
            </div>
            <div className="h-24 rounded-xl pastel-bg-main flex items-center justify-center text-navy font-medium shadow-lg">
              Morning Mist
            </div>
          </div>
        </motion.div>

        {/* Usage Examples */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="mt-12 pastel-dashboard-card"
        >
          <h3 className="pastel-heading text-2xl font-semibold mb-6">
            💫 Component Examples
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Button Examples */}
            <div>
              <h4 className="pastel-subheading font-medium mb-3">Buttons</h4>
              <div className="space-y-3">
                <button className="w-full pastel-button-primary">
                  Primary Button
                </button>
                <button className="w-full pastel-button-secondary">
                  Secondary Button
                </button>
              </div>
            </div>

            {/* Status Examples */}
            <div>
              <h4 className="pastel-subheading font-medium mb-3">Status Colors</h4>
              <div className="space-y-2">
                <div className="pastel-status-success px-3 py-2 rounded-lg text-sm">
                  ✅ Success Message
                </div>
                <div className="pastel-status-warning px-3 py-2 rounded-lg text-sm">
                  ⚠️ Warning Message
                </div>
                <div className="pastel-status-error px-3 py-2 rounded-lg text-sm">
                  ❌ Error Message
                </div>
                <div className="pastel-status-info px-3 py-2 rounded-lg text-sm">
                  ℹ️ Info Message
                </div>
              </div>
            </div>

            {/* Input Examples */}
            <div>
              <h4 className="pastel-subheading font-medium mb-3">Input Fields</h4>
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Normal input"
                  className="w-full pastel-input"
                />
                <input
                  type="text"
                  placeholder="Focused input"
                  className="w-full pastel-input"
                  autoFocus
                />
              </div>
            </div>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-12 text-center"
        >
          <p className="pastel-body">
            🎨 Perfect for healthcare applications - calming, professional, and accessible
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default PastelColorShowcase;
