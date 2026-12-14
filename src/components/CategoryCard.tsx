import React from 'react';
import { Link } from 'react-router-dom';
import {
  Armchair,
  BookOpen,
  Droplets,
  Dumbbell,
  Footprints,
  Gamepad2,
  Headphones,
  Laptop,
  Monitor,
  Package,
  Puzzle,
  Shirt,
  Smartphone,
  Smile,
  Sparkles,
  Utensils,
  Watch,
  Wind,
} from 'lucide-react';
import type { Category } from '../types/store';

function CategoryIcon({ name }: { name: string }) {
  const cls = 'w-5 h-5 text-[#2563EB] dark:text-[#42C8FF]';
  switch (name) {
    case 'Headphones':
      return <Headphones className={cls} />;
    case 'Smartphone':
      return <Smartphone className={cls} />;
    case 'Laptop':
      return <Laptop className={cls} />;
    case 'Monitor':
      return <Monitor className={cls} />;
    case 'Shirt':
      return <Shirt className={cls} />;
    case 'Sparkles':
      return <Sparkles className={cls} />;
    case 'Smile':
      return <Smile className={cls} />;
    case 'Footprints':
      return <Footprints className={cls} />;
    case 'Watch':
      return <Watch className={cls} />;
    case 'Wind':
      return <Wind className={cls} />;
    case 'Armchair':
      return <Armchair className={cls} />;
    case 'Droplets':
      return <Droplets className={cls} />;
    case 'Dumbbell':
      return <Dumbbell className={cls} />;
    case 'BookOpen':
      return <BookOpen className={cls} />;
    case 'Gamepad2':
      return <Gamepad2 className={cls} />;
    case 'Utensils':
      return <Utensils className={cls} />;
    case 'Puzzle':
      return <Puzzle className={cls} />;
    default:
      return <Package className={cls} />;
  }
}

interface CategoryCardProps {
  category: Category;
  productCount?: number;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category, productCount }) => {
  return (
    <Link
      to={`/category/${category.slug}`}
      className="group rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#101C35] p-5 flex flex-col justify-between gap-4 hover:border-[#2563EB] dark:hover:border-[#42C8FF] hover:-translate-y-0.5 transition-all duration-150"
    >
      <div className="flex items-center justify-between">
        <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
          <CategoryIcon name={category.iconName} />
        </div>
        {typeof productCount === 'number' && (
          <span className="text-xs font-mono text-slate-400 tabular-nums">
            {productCount} {productCount === 1 ? 'item' : 'items'}
          </span>
        )}
      </div>
      <div>
        <h3 className="text-sm font-semibold text-[#101C35] dark:text-white group-hover:text-[#2563EB] dark:group-hover:text-[#42C8FF] transition-colors">
          {category.name}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
          {category.description}
        </p>
      </div>
    </Link>
  );
};
