import React from 'react';
import { MapViewer } from '../Map/MapViewer';
import { Slider } from '../UI/Slider';
import { Card, CardBody } from '../UI/Card';

interface HeatmapPanelProps {
  latitude: number;
  longitude: number;
  heatmapUrl?: string;
  minValue?: number;
  maxValue?: number;
  opacity?: number;
  onOpacityChange?: (value: number) => void;
}

export const HeatmapPanel: React.FC<HeatmapPanelProps> = ({
  latitude,
  longitude,
  heatmapUrl,
  minValue = 0,
  maxValue = 100,
  opacity = 70,
  onOpacityChange,
}) => {
  const handleOpacityChange = onOpacityChange ?? (() => undefined);

  return (
    <div className="space-y-4">
      <div className="h-64 rounded-lg overflow-hidden">
        <MapViewer
          latitude={latitude}
          longitude={longitude}
          imageryUrl={heatmapUrl}
          height="h-full"
        />
      </div>

      <Card>
        <CardBody className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-white mb-3">Heatmap Legend</h4>
            <div className="flex items-end gap-2 h-8">
              <div className="flex-1 h-full flex">
                {['#00ff00', '#90ff00', '#ffff00', '#ff9000', '#ff0000'].map(
                  (color, i) => (
                    <div
                      key={i}
                      className="flex-1"
                      style={{ backgroundColor: color }}
                    />
                  )
                )}
              </div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-white/60">
              <span>Low ({minValue})</span>
              <span>High ({maxValue})</span>
            </div>
          </div>

          <Slider
            label="Opacity"
            value={opacity}
            onChange={handleOpacityChange}
            min={0}
            max={100}
            unit="%"
          />
        </CardBody>
      </Card>
    </div>
  );
};
