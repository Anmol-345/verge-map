import * as Haptics from 'expo-haptics';
import { useRouter } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Image, ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Polyline } from 'react-native-svg';

import { useUserLocation } from '@/hooks/use-user-location';
import { MAP_NODES, MapNode } from '../constants/map-data';
import { useRouting } from '../hooks/use-routing';

const mapImage = require('../assets/images/mapbg.jpeg');

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export default function MapView() {
  const [selectedDestination, setSelectedDestination] = useState<MapNode | null>(null);
  const [route, setRoute] = useState<string[] | null>(null);
  const { findShortestPath } = useRouting();
  const { svgCoords: userLocation, errorMsg, permissionDenied, locationReady } =
    useUserLocation();
  const router = useRouter();
  const [modalShown, setModalShown] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [layoutWidth, setLayoutWidth] = useState<number>(0);
  const [layoutHeight, setLayoutHeight] = useState<number>(0);

  // Track latest destination in a ref so the live-routing effect can use it
  const selectedDestRef = useRef<MapNode | null>(null);
  selectedDestRef.current = selectedDestination;

  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);

  // Show off-campus / permission-denied modal once location is ready
  useEffect(() => {
    if (isMounted && locationReady && userLocation === null && !modalShown) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      const reason = permissionDenied ? '?reason=permission' : '';
      router.push(`/modal${reason}` as any);
      setModalShown(true);
    } else if (isMounted && userLocation !== null) {
      setModalShown(false);
    }
  }, [userLocation, modalShown, router, isMounted, locationReady, permissionDenied]);

  // ── Pulsing user-location animation ───────────────────────────────────────
  const pulse = useSharedValue(1);
  useEffect(() => {
    pulse.value = withRepeat(
      withTiming(1.5, { duration: 900, easing: Easing.inOut(Easing.ease) }),
      -1,
      true
    );
  }, [pulse]);

  const animatedProps = useAnimatedProps(() => ({ r: 10 * pulse.value }));

  // ── Nearest node finder ───────────────────────────────────────────────────
  const findNearestNode = (coords: { x: number; y: number }): MapNode | null => {
    let closest: MapNode | null = null;
    let minDist = Infinity;
    MAP_NODES.forEach(node => {
      const d = Math.hypot(node.x - coords.x, node.y - coords.y);
      if (d < minDist) { minDist = d; closest = node; }
    });
    return closest;
  };

  // ── Live route recalculation when location changes ────────────────────────
  useEffect(() => {
    if (!userLocation || !selectedDestRef.current) return;

    const startNode = findNearestNode(userLocation);
    if (!startNode) return;

    const path = findShortestPath(startNode.id, selectedDestRef.current.id);
    setRoute(path);
  }, [userLocation, findShortestPath]);

  // ── Destination tap handler ───────────────────────────────────────────────
  const handleDestinationSelect = (dest: MapNode) => {
    if (!userLocation) {
      // Still show the destination but indicate no location
      setSelectedDestination(dest);
      setRoute(null);
      return;
    }

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    const startNode = findNearestNode(userLocation);
    if (startNode) {
      setSelectedDestination(dest);
      setRoute(findShortestPath(startNode.id, dest.id));
    }
  };

  const handleClearRoute = () => {
    setSelectedDestination(null);
    setRoute(null);
  };

  const destinations = useMemo(
    () => MAP_NODES.filter(node => node.type === 'destination'),
    []
  );

  // ── Scale / offset for SVG overlay ───────────────────────────────────────
  const INTRINSIC_W = 1472;
  const INTRINSIC_H = 704;

  const { scale, offsetX, offsetY, renderedW, renderedH } = useMemo(() => {
    if (layoutWidth === 0 || layoutHeight === 0) {
      return { scale: 1, offsetX: 0, offsetY: 0, renderedW: INTRINSIC_W, renderedH: INTRINSIC_H };
    }

    // We want the image to "contain", meaning it preserves aspect ratio and fits inside the screen.
    const s = Math.min(layoutWidth / INTRINSIC_W, layoutHeight / INTRINSIC_H);
    const w = INTRINSIC_W * s;
    const h = INTRINSIC_H * s;

    return {
      scale: s,
      offsetX: (layoutWidth - w) / 2,
      offsetY: (layoutHeight - h) / 2,
      renderedW: w,
      renderedH: h,
    };
  }, [layoutWidth, layoutHeight]);

  // Natural coordinate mapping as captured from the reference image
  const toSvgX = (x: number) => x * scale;
  const toSvgY = (y: number) => y * scale;

  return (
    <View
      style={styles.container}
      onLayout={(e) => {
        setLayoutWidth(e.nativeEvent.layout.width);
        setLayoutHeight(e.nativeEvent.layout.height);
      }}
    >
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <Image
          source={mapImage}
          style={{ width: renderedW, height: renderedH }}
          resizeMode="contain"
        />

        {/* SVG overlay exactly covering the rendered image bounds */}
        {layoutWidth > 0 && (
          <Svg
            height={renderedH}
            width={renderedW}
            style={{ position: 'absolute', top: offsetY, left: offsetX }}
          >
            {/* All map nodes */}
            {MAP_NODES.map(node => (
              <Circle
                key={node.id}
                cx={toSvgX(node.x)}
                cy={toSvgY(node.y)}
                r={node.type === 'destination' ? 7 : node.type === 'checkpoint' ? 5 : 3}
                fill={
                  selectedDestination?.id === node.id
                    ? '#FFD700'
                    : node.type === 'destination'
                      ? '#FF6347'
                      : node.type === 'checkpoint'
                        ? '#32CD32'
                        : 'transparent'
                }
                stroke={node.type === 'point' ? 'transparent' : '#FFF'}
                strokeWidth={selectedDestination?.id === node.id ? 2.5 : 1}
              />
            ))}

            {/* Route polyline */}
            {route && (
              <Polyline
                points={route
                  .map(id => {
                    const n = MAP_NODES.find(nd => nd.id === id);
                    if (!n) return '';
                    return `${toSvgX(n.x)},${toSvgY(n.y)}`;
                  })
                  .join(' ')}
                fill="none"
                stroke="#800080" // Solid Purple
                strokeWidth="4"
              />
            )}

            {/* User location marker */}
            {userLocation && (
              <AnimatedCircle
                cx={toSvgX(userLocation.x)}
                cy={toSvgY(userLocation.y)}
                fill="rgba(0, 150, 255, 0.8)"
                stroke="#FFFFFF"
                strokeWidth={2.5}
                animatedProps={animatedProps}
              />
            )}
          </Svg>
        )}
      </View>

      {/* Error / off-campus banner */}
      {errorMsg && (
        <View style={styles.errorBanner}>
          <Text style={styles.errorText}>{errorMsg}</Text>
        </View>
      )}

      {/* Active route banner */}
      {selectedDestination && (
        <TouchableOpacity
          style={styles.routeInfo}
          onPress={handleClearRoute}
          activeOpacity={0.8}
        >
          <Text style={styles.routeInfoText}>
            📍 Navigating to: {selectedDestination.name}
          </Text>
          {!userLocation && (
            <Text style={styles.routeInfoHint}>⚠️ Waiting for GPS…</Text>
          )}
          {userLocation && route && (
            <Text style={styles.routeInfoHint}>
              {route.length - 1} waypoints  •  Tap to clear
            </Text>
          )}
          {userLocation && !route && (
            <Text style={styles.routeInfoHint}>No path found  •  Tap to clear</Text>
          )}
        </TouchableOpacity>
      )}

      {/* Destination picker chips */}
      <View style={styles.destinationContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.destinationScroll}
        >
          {destinations.map(dest => {
            const isSelected = selectedDestination?.id === dest.id;
            return (
              <TouchableOpacity
                key={dest.id}
                style={[styles.destinationChip, isSelected && styles.destinationChipSelected]}
                onPress={() => handleDestinationSelect(dest)}
                activeOpacity={0.7}
              >
                <Text
                  style={[styles.destinationText, isSelected && styles.destinationTextSelected]}
                >
                  {dest.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  errorBanner: {
    position: 'absolute',
    top: 60,
    alignSelf: 'center',
    backgroundColor: 'rgba(255, 60, 60, 0.95)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    zIndex: 100,
  },
  errorText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
  routeInfo: {
    position: 'absolute',
    top: 110,
    alignSelf: 'center',
    backgroundColor: 'rgba(20, 20, 20, 0.95)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 8,
    minWidth: 240,
  },
  routeInfoText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 16,
    marginBottom: 4,
  },
  routeInfoHint: {
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: 12,
    fontWeight: '500',
  },
  destinationContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
  },
  destinationScroll: {
    paddingHorizontal: 16,
  },
  destinationChip: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 24,
    marginRight: 10,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  destinationChipSelected: {
    backgroundColor: '#FF6347',
    borderColor: '#FF8A75',
    transform: [{ scale: 1.05 }],
  },
  destinationText: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
    fontWeight: '600',
  },
  destinationTextSelected: {
    color: '#fff',
    fontWeight: '800',
  },
});


