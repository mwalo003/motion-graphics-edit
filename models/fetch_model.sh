#!/bin/bash
# Downloads the person cut-out model used by pipeline/matte.py (Robust Video Matting, MobileNetV3, fp32 ONNX).
# Not stored in the repo: the weights are GPL-3.0 (github.com/PeterL1n/RobustVideoMatting) and 15 MB.
cd "$(dirname "$0")" && curl -L -o rvm_mobilenetv3_fp32.onnx \
  https://github.com/PeterL1n/RobustVideoMatting/releases/download/v1.0.0/rvm_mobilenetv3_fp32.onnx && ls -la rvm_mobilenetv3_fp32.onnx
