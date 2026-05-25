import React from 'react';
import { Trash2, Download, Eye, Satellite } from 'lucide-react';
import { Card, CardBody } from '../UI/Card';
import { Button } from '../UI/Button';

interface SavedCardProps {
  location: string;
  yearA: number;
  yearB: number;
  stat: string;
  statLabel: string;
  dateCreated: string;
  onView?: () => void;
  onDownload?: () => void;
  onDelete?: () => void;
}

export const SavedCard: React.FC<SavedCardProps> = ({
  location,
  yearA,
  yearB,
  stat,
  dateCreated,
  onView,
  onDownload,
  onDelete,
}) => {
  return (
    <Card isHoverable>
      <CardBody className="space-y-3 flex flex-col h-full">
        {/* Thumbnail SVG Placeholder */}
        <div className="w-full h-32 bg-[#1a1a1a] border border-white/10 rounded-lg overflow-hidden flex flex-col items-center justify-center text-white/40">
          <Satellite size={32} className="mb-2 text-green-500/50" />
          <span className="text-xs max-w-[80%] text-center truncate">{location}</span>
        </div>

        {/* Content */}
        <div className="flex-1">
          <h3 className="font-semibold text-white truncate" title={location}>{location}</h3>
          <p className="text-xs text-white/60 mb-2">
            {yearA} → {yearB}
          </p>
          
          {/* Tag */}
          <div className="inline-block bg-green-500/10 border border-green-500/20 rounded-full px-2 py-1 mb-2">
            <span className="text-xs font-bold text-green-400">{stat}</span>
          </div>
        </div>

        {/* Date */}
        <p className="text-xs text-white/50">{new Date(dateCreated).toLocaleDateString()}</p>

        {/* Actions */}
        <div className="flex gap-2 pt-2 border-t border-white/10">
          <Button
            size="sm"
            variant="ghost"
            icon={<Eye size={14} />}
            onClick={onView}
            className="flex-1"
          >
            View
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<Download size={14} />}
            onClick={onDownload}
            className="flex-1"
          >
            Report
          </Button>
          <Button
            size="sm"
            variant="ghost"
            icon={<Trash2 size={14} />}
            onClick={onDelete}
            className="flex-1 text-red-400 hover:text-red-300"
          >
            Delete
          </Button>
        </div>
      </CardBody>
    </Card>
  );
};
