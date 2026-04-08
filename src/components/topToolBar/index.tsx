import React from 'react';
import { LineStyleConfig, CanvasConfig } from '../../types';

interface TopToolbarProps {
  lineStyle: LineStyleConfig;
  onChange: (style: LineStyleConfig) => void;
  canvasConfig: CanvasConfig;
  onCanvasChange: (config: CanvasConfig) => void;
}

export function TopToolbar({ lineStyle, onChange, canvasConfig, onCanvasChange }: TopToolbarProps) {
  return (
    <div className="h-14 border-b border-gray-200 bg-white flex items-center px-6 gap-4 z-50 relative shadow-sm shrink-0 overflow-x-auto">
      <div className="font-semibold text-gray-800 mr-2 whitespace-nowrap">Flow Editor</div>
      
      <div className="h-8 w-px bg-gray-300 mx-1 shrink-0"></div>

      {/* 线条配置 */}
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-sm font-bold text-gray-700">线条配置:</span>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">Color:</span>
          <input 
            type="color" 
            value={lineStyle.color} 
            onChange={(e) => onChange({ ...lineStyle, color: e.target.value })}
            className="w-6 h-6 rounded cursor-pointer border-0 p-0"
          />
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">Thickness:</span>
          <input 
            type="range" 
            min="1" 
            max="8" 
            value={lineStyle.thickness} 
            onChange={(e) => onChange({ ...lineStyle, thickness: parseInt(e.target.value) })}
            className="w-24 cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">Style:</span>
          <select 
            value={lineStyle.style} 
            onChange={(e) => onChange({ ...lineStyle, style: e.target.value as any })}
            className="text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500 bg-white"
          >
            <option value="solid">Solid</option>
            <option value="dashed">Dashed</option>
            <option value="dotted">Dotted</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">Layout:</span>
          <select 
            value={lineStyle.layoutDirection || 'auto'} 
            onChange={(e) => onChange({ ...lineStyle, layoutDirection: e.target.value as any })}
            className="text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500 bg-white"
          >
            <option value="auto">Auto</option>
            <option value="horizontal">Horizontal</option>
            <option value="vertical">Vertical</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <label className="flex items-center gap-2 cursor-pointer">
            <input 
              type="checkbox" 
              checked={lineStyle.animated} 
              onChange={(e) => onChange({ ...lineStyle, animated: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
            />
            <span className="text-sm font-medium text-gray-600">Animated</span>
          </label>
        </div>
      </div>

      <div className="h-8 w-px bg-gray-300 mx-1 shrink-0"></div>

      {/* 画布配置 */}
      <div className="flex items-center gap-4 shrink-0">
        <span className="text-sm font-bold text-gray-700">画布配置:</span>
        
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">Grid Color:</span>
          <input 
            type="color" 
            value={canvasConfig.gridColor} 
            onChange={(e) => onCanvasChange({ ...canvasConfig, gridColor: e.target.value })}
            className="w-6 h-6 rounded cursor-pointer border-0 p-0"
          />
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-gray-600">Layout:</span>
          <select 
            value={canvasConfig.layout} 
            onChange={(e) => onCanvasChange({ ...canvasConfig, layout: e.target.value as any })}
            className="text-sm border border-gray-300 rounded px-2 py-1 outline-none focus:border-blue-500 bg-white"
          >
            <option value="free">自由</option>
            <option value="vertical">垂直</option>
            <option value="horizontal">水平</option>
          </select>
        </div>
      </div>
    </div>
  );
}
