import React from 'react';

export type NodeType = 'if' | 'switch' | 'loop' | 'task';

export interface LineStyleConfig {
  color: string;
  thickness: number;
  animated: boolean;
  style: 'solid' | 'dashed' | 'dotted';
  layoutDirection?: 'horizontal' | 'vertical' | 'auto';
}

export interface CanvasConfig {
  gridColor: string;
  layout: 'free' | 'vertical' | 'horizontal';
}

export interface NodeData {
  id: string;
  type: NodeType;
  x: number;
  y: number;
  data?: any;
}

export interface ConnectionData {
  id: string;
  fromNode: string;
  fromHandle: string;
  toNode: string;
  toHandle: string;
}

export interface HandleConfig {
  id: string;
  label?: string;
}

export interface NodeConfigType {
  type: NodeType;
  color: string;
  icon: React.ElementType;
  label: string;
  inputs: HandleConfig[];
  outputs: HandleConfig[];
}
