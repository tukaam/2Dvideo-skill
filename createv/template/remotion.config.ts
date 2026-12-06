import { Config } from "@remotion/cli/config";

/**
 * Remotion configuration for 1080x1920 30fps YouTube Shorts.
 */
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setCodec("h264");
Config.setPixelFormat("yuv420p");
Config.setCrf(18); // high quality
Config.setVideoImageFormat("jpeg");
Config.setConcurrency(4);
