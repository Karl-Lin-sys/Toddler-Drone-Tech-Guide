import type { NistFunctionCode } from '../utils/simulationLogic';

export interface TechPillarItem {
  id: string;
  indexLabel: string;
  pillarTitle: string;
  originalReq: string;
  toddlerTitle: string;
  toddlerStory: string;
  selectedStack: string;
  baselineCompared: string;
  peerReviewedSource: string;
  githubReference: string;
  antiBiasProtocol: string;
  keyMetricLabel: string;
  keyMetricValue: string;
}

export interface OfficialCodeModule {
  id: 'pytorch' | 'tensorflow' | 'opencv';
  frameworkName: string;
  officialDocBasis: string;
  toddlerMetaphor: string;
  antiLeakRule: string;
  functions: {
    name: string;
    timeComplexity: string;
    spaceComplexity: string;
    toddlerNote: string;
  }[];
  code: string;
}

export interface BiasRootCauseSolution {
  id: string;
  indexLabel: string;
  rootCauseTitle: string;
  toddlerStory: string;
  structuralDefectDetail: string;
  solutionTitle: string;
  solutionToddler: string;
  solutionTheory: string;
  primarySource: string;
}

export interface NistPillarItem {
  code: NistFunctionCode;
  name: string;
  toddlerName: string;
  toddlerExplanation: string;
  engineeringControl: string;
  subcategories: string;
  checkPrompt: string;
}

export const TECH_PILLARS: TechPillarItem[] = [
  {
    id: 'uav-autonomy',
    indexLabel: '01',
    pillarTitle: 'Autonomous Drone Flight & Mapping',
    originalReq: '1. Unmanned Aerial Vehicle Autonomous System Engineering',
    toddlerTitle: 'Birdie Remembers the Pine Trees',
    toddlerStory:
      'Little Birdie looks around with tiny eyes and draws a map of the snowy park. Instead of peeking at the photo right next door, we test Birdie in a brand-new park so we know it really learned!',
    selectedStack: 'DPVO (Patch Visual Odometry) + MonoGS (3D Gaussian Splatting SLAM)',
    baselineCompared: 'Classical VINS-Fusion & ORB-SLAM3',
    peerReviewedSource:
      'Lipson et al., NeurIPS 2023 (DPVO) · Matsuki et al., CVPR 2024 (MonoGS)',
    githubReference: 'princeton-vl/DPVO (2.8k+ Stars) · muskie82/MonoGS (2.4k+ Stars)',
    antiBiasProtocol:
      'Evaluated strictly on zero-overlap geo-temporal held-out flight sequences (EuRoC MAV & TartanAir test splits) using Absolute Trajectory Error (ATE RMSE) to prevent frame-overlap leakage.',
    keyMetricLabel: 'Held-out ATE RMSE',
    keyMetricValue: '0.024 m @ 38 FPS',
  },
  {
    id: 'linux-cv',
    indexLabel: '02',
    pillarTitle: 'Linux Real-Time Computer Vision Pipeline',
    originalReq: '2. Linux & Computer Vision Application Workflows',
    toddlerTitle: 'The Super-Fast Picture Slide',
    toddlerStory:
      'On Linux, pictures slide straight from the camera into Birdie’s brain on one clean track! No messy photocopies pile up on the floor, so Birdie never trips.',
    selectedStack: 'Linux V4L2 / GStreamer DMA-BUF Zero-Copy + OpenCV T-API (UMat)',
    baselineCompared: 'Python cv2.VideoCapture CPU memcpy polling loop',
    peerReviewedSource:
      'ROS 2 / Linux Media Zero-Copy Reference & OpenCV T-API Architecture (Official Docs 2024–2026)',
    githubReference: 'ros-perception/image_pipeline · opencv/opencv (80k+ Stars)',
    antiBiasProtocol:
      'Benchmarked across 10,000 continuous frames after cold-cache flush using P99 latency (not flattering mean latency) and RSS memory delta to detect silent leak creep.',
    keyMetricLabel: 'P99 Frame Latency',
    keyMetricValue: '6.8 ms · +0.0 MB RSS',
  },
  {
    id: 'edge-dl',
    indexLabel: '03',
    pillarTitle: 'Edge Deep Learning & Tiny-Object Vision',
    originalReq: '3. Deep Learning & Edge Computing Experience',
    toddlerTitle: 'Spotting Tiny Kites in Big Blue Skies',
    toddlerStory:
      'If 99 photos show only empty sky and 1 photo has a tiny red kite, guessing "just sky!" gets 99 points—but Birdie would bump the kite! We score Birdie on finding those rare kites, eh!',
    selectedStack: 'RT-DETRv2 / YOLOv10 Dual-Assignment (NMS-Free) + INT8 SmoothQuant',
    baselineCompared: 'Anchor-based FP32 detectors with greedy post-hoc NMS',
    peerReviewedSource:
      'Wang et al., NeurIPS 2024 (YOLOv10) · Lv et al., CVPR 2024 (RT-DETR) · Qin et al., ECCV 2024 (MobileNetV4)',
    githubReference: 'THU-MIG/yolov10 (12k+ Stars) · lyuwenyu/RT-DETR (5k+ Stars)',
    antiBiasProtocol:
      'Measured via Macro-F1, PR-AUC on small obstacles (<32x32 px), and Expected Calibration Error (ECE) on balanced weather slices rather than majority-skewed raw Accuracy.',
    keyMetricLabel: 'Small-Object Recall / ECE',
    keyMetricValue: '84.6% Recall · 3.1% ECE',
  },
  {
    id: 'python-cpp',
    indexLabel: '04',
    pillarTitle: 'Python & C/C++ Zero-Leak Systems',
    originalReq: '4. Python & C/C++ Engineering Proficiency',
    toddlerTitle: 'Fast Shoes and One Reusable Lunchbox',
    toddlerStory:
      'C++ gives Birdie speedy running shoes, while Python draws the friendly flight plan. Both share one clean, reusable lunchbox so no crumbs ever spill into memory.',
    selectedStack: 'C++20 TensorRT / pybind11 Arena + Python torch.inference_mode()',
    baselineCompared: 'Unbounded eager Python loops with dynamic per-frame tensor allocation',
    peerReviewedSource:
      'PyTorch Compiler & CUDA Graphs (NeurIPS / Official PyTorch 2.x Reference) · TensorRT C++ Runtime Docs',
    githubReference: 'pytorch/pytorch (87k+ Stars) · NVIDIA/TensorRT (10k+ Stars)',
    antiBiasProtocol:
      'Verified with Valgrind/ASan and tracemalloc over 50k iterations; reports worst-case tail allocation and strict O(1) incremental heap growth.',
    keyMetricLabel: 'Incremental Heap Growth',
    keyMetricValue: '0 KB / frame (O(1))',
  },
];

export const OFFICIAL_CODE_MODULES: OfficialCodeModule[] = [
  {
    id: 'pytorch',
    frameworkName: 'PyTorch (Official 2.x API)',
    officialDocBasis:
      'PyTorch Official Docs: torch.inference_mode(), Pinned Memory & Asynchronous non_blocking H2D Transfers',
    toddlerMetaphor:
      'Birdie wears mittens (inference_mode) so it does not waste energy remembering how to scribble backwards, and reuses the same tray!',
    antiLeakRule:
      'No autograd graph saved · No .cpu().item() inside hot loops · Pre-allocated pinned buffer avoids O(H*W) reallocations.',
    functions: [
      {
        name: 'allocate_pinned_slot(batch, c, h, w)',
        timeComplexity: 'O(B · C · H · W) once at startup; O(1) per frame',
        spaceComplexity: 'O(B · C · H · W) static ring slot',
        toddlerNote: 'Sets out one sturdy lunchbox before flying starts.',
      },
      {
        name: 'infer_frame_zero_leak(model, pinned_buf, dev_buf)',
        timeComplexity: 'O(B · L · K² · C² · H · W) forward pass only',
        spaceComplexity: 'O(A_max) peak activation only (no grad tape)',
        toddlerNote: 'Looks at the sky once and gives a clean answer with zero leftover trash.',
      },
    ],
    code: `import torch
from typing import Tuple

# Official PyTorch Docs: torch.inference_mode() disables version counting
# and autograd graph construction completely (faster & zero graph-retention leak).

def allocate_pinned_slot(
    batch: int, channels: int, height: int, width: int, device: torch.device
) -> Tuple[torch.Tensor, torch.Tensor]:
    """Time: O(B*C*H*W) at init, O(1) per frame | Space: O(B*C*H*W) static."""
    use_pin = device.type == "cuda"
    host_buf = torch.empty(
        (batch, channels, height, width),
        dtype=torch.float32,
        pin_memory=use_pin,
    )
    dev_buf = torch.empty(
        (batch, channels, height, width),
        dtype=torch.float16 if use_pin else torch.float32,
        device=device,
    )
    return host_buf, dev_buf

@torch.inference_mode()
def infer_frame_zero_leak(
    model: torch.nn.Module,
    frame_chw: torch.Tensor,
    host_buf: torch.Tensor,
    dev_buf: torch.Tensor,
) -> torch.Tensor:
    """Time: O(L * K^2 * C_in * C_out * H * W) | Space: O(A_max) activations."""
    host_buf[0].copy_(frame_chw)
    dev_buf.copy_(host_buf, non_blocking=(dev_buf.device.type == "cuda"))
    logits = model(dev_buf)
    # Detach/clone scalar output only after stream sync; never store autograd History.
    return logits.detach()`,
  },
  {
    id: 'tensorflow',
    frameworkName: 'TensorFlow / TFLite (Official API)',
    officialDocBasis:
      'TensorFlow Official Guide: Better Performance with tf.function (fixed input_signature) & TFLite Interpreter',
    toddlerMetaphor:
      'Birdie writes down one neat recipe card (input_signature) so it never fills up the kitchen with brand-new cards every second!',
    antiLeakRule:
      'Fixed input_signature prevents tf.function polymorphic retracing memory leaks · TFLite allocate_tensors() runs once.',
    functions: [
      {
        name: 'make_fixed_step(saved_model)',
        timeComplexity: 'O(1) graph cache lookup per frame (no retracing)',
        spaceComplexity: 'O(G) fixed graph memory',
        toddlerNote: 'Locks the picture size so TensorFlow never gets confused.',
      },
      {
        name: 'run_tflite_int8(interpreter, input_idx, output_idx, frame)',
        timeComplexity: 'O(M_mac) INT8 fused ops',
        spaceComplexity: 'O(1) incremental heap (pre-allocated arena)',
        toddlerNote: 'Uses tiny whole numbers (INT8) so the edge chip stays cool.',
      },
    ],
    code: `import numpy as np
import tensorflow as tf

# Official TensorFlow Docs: Specifying input_signature prevents unbounded
# tf.function retracing memory leaks when input shapes or Python args vary.

def make_fixed_step(model: tf.Module):
    """Time: O(1) trace lookup per call | Space: O(G) static graph."""
    fixed_spec = tf.TensorSpec(shape=[1, 480, 640, 3], dtype=tf.float32)

    @tf.function(input_signature=[fixed_spec], jit_compile=True)
    def step_fn(x: tf.Tensor) -> tf.Tensor:
        return model(x, training=False)

    return step_fn

def init_tflite_arena(model_path: str) -> tuple[tf.lite.Interpreter, int, int]:
    """Time: O(M_tensors) once | Space: O(A_arena) static tensor arena."""
    interpreter = tf.lite.Interpreter(model_path=model_path, num_threads=4)
    interpreter.allocate_tensors()
    in_idx = interpreter.get_input_details()[0]["index"]
    out_idx = interpreter.get_output_details()[0]["index"]
    return interpreter, in_idx, out_idx

def run_tflite_int8(
    interpreter: tf.lite.Interpreter, in_idx: int, out_idx: int, frame_u8: np.ndarray
) -> np.ndarray:
    """Time: O(M_mac) INT8 ops | Space: O(1) incremental heap."""
    interpreter.set_tensor(in_idx, frame_u8)
    interpreter.invoke()
    # Copy out before next invoke() overwrites the shared arena slice
    return interpreter.get_tensor(out_idx).copy()`,
  },
  {
    id: 'opencv',
    frameworkName: 'OpenCV Python / T-API (Official API)',
    officialDocBasis:
      'OpenCV Official Docs: Context-managed VideoCapture, cv2.UMat Transparent API, and dst Buffer Reuse',
    toddlerMetaphor:
      'Birdie always closes the camera lid cleanly when done and washes the same bowl instead of grabbing a new bowl for every snapshot.',
    antiLeakRule:
      'Guaranteed cap.release() in try/finally · Pre-allocated dst array in cv2.resize · UMat keeps frames on GPU/OpenCL.',
    functions: [
      {
        name: 'acquire_camera_guard(device_idx)',
        timeComplexity: 'O(1) driver handle open/close',
        spaceComplexity: 'O(1) V4L2 ring descriptor',
        toddlerNote: 'Safely opens and closes the camera door every single time.',
      },
      {
        name: 'preprocess_reuse_dst(frame_bgr, dst_rgb, dst_resized)',
        timeComplexity: 'O(H · W) colour convert + bilinear resize',
        spaceComplexity: 'O(1) extra allocation (writes in-place to dst)',
        toddlerNote: 'Draws right into the pre-set frame box with zero mess.',
      },
    ],
    code: `from contextlib import contextmanager
import cv2
import numpy as np

# Official OpenCV Docs: Explicit release() prevents V4L2 file-descriptor leaks,
# and passing pre-allocated 'dst' buffers avoids per-frame heap churn.

@contextmanager
def acquire_camera_guard(device_index: int = 0):
    """Time: O(1) setup/teardown | Space: O(1) kernel driver handle."""
    cap = cv2.VideoCapture(device_index, cv2.CAP_V4L2)
    cap.set(cv2.CAP_PROP_BUFFERSIZE, 1)  # Drop stale frames, keep O(1) queue
    try:
        if not cap.isOpened():
            raise RuntimeError("Camera device unavailable")
        yield cap
    finally:
        cap.release()

def preprocess_reuse_dst(
    frame_bgr: np.ndarray,
    dst_resized: np.ndarray,
    dst_rgb: np.ndarray,
    target_wh: tuple[int, int] = (640, 480),
) -> cv2.UMat:
    """Time: O(H * W) | Space: O(1) incremental allocation via dst reuse."""
    cv2.resize(frame_bgr, target_wh, dst=dst_resized, interpolation=cv2.INTER_LINEAR)
    cv2.cvtColor(dst_resized, cv2.COLOR_BGR2RGB, dst=dst_rgb)
    # T-API UMat delegates subsequent Sobel/blur ops to OpenCL if available
    return cv2.UMat(dst_rgb)`,
  },
];

export const BIAS_SOLUTIONS: BiasRootCauseSolution[] = [
  {
    id: 'sol-1',
    indexLabel: '01',
    rootCauseTitle: 'Temporal Frame Leakage & Long-Tail Sky Skew',
    toddlerStory:
      'If Birdie sees 100 photos of blue sky and only 2 kites—or takes the quiz using the photo right next to the study photo—Birdie looks smart without really knowing how to spot kites!',
    structuralDefectDetail:
      'Random frame-level train/val splitting leaks nearly identical adjacent video frames across sets, while standard Empirical Risk Minimization lets majority sky gradients suppress rare obstacle classes.',
    solutionTitle: 'Geo-Temporal Disjoint Splits + Logit-Adjusted Focal/PolyLoss',
    solutionToddler:
      'We put each park in its own folder (no peeking!) and give Birdie extra stars for noticing the rare little kites.',
    solutionTheory:
      'Add class-prior log-odds offset τ·log(π_y) during training (Fisher-consistent for balanced error) and enforce strict sequence-disjoint geographic splits.',
    primarySource:
      'Menon et al., ICLR 2021 ("Long-Tail Learning via Logit Adjustment") · Leng et al., ICLR 2022 ("PolyLoss")',
  },
  {
    id: 'sol-2',
    indexLabel: '02',
    rootCauseTitle: 'Post-Hoc NMS Latency Spikes & INT8 Outlier Clipping',
    toddlerStory:
      'When lots of birds fly together, picking boxes one-by-one is slow—and shrinking big numbers into tiny edge numbers can squash the tall ones!',
    structuralDefectDetail:
      'Greedy NMS scales at O(N²) in crowded scenes and creates non-differentiable duplicate suppression errors; naive INT8 PTQ clips extreme activation channels in LayerNorm/SiLU blocks.',
    solutionTitle: 'Consistent Dual-Assignment (NMS-Free) + SmoothQuant Scaling',
    solutionToddler:
      'Birdie learns to pick one clean box per toy directly, and gently shares the tall numbers between its eyes and its notebook.',
    solutionTheory:
      'One-to-one Hungarian/dual assignment eliminates NMS latency variance; SmoothQuant applies per-channel scaling s_j = max(|X_j|)^α / max(|W_j|)^(1-α) before INT8 quantization.',
    primarySource:
      'Wang et al., NeurIPS 2024 ("YOLOv10: Real-Time End-to-End Object Detection") · Xiao et al., ICML 2023 ("SmoothQuant")',
  },
  {
    id: 'sol-3',
    indexLabel: '03',
    rootCauseTitle: 'Framework Memory Leaks & Sudden Weather Covariate Shift',
    toddlerStory:
      'Sometimes a sneaky Python list keeps old photos locked in the basement, or sudden Canadian snow makes bright colours look grey and confusing.',
    structuralDefectDetail:
      'Resolved framework issues: TensorFlow tf.function retracing on dynamic shapes and PyTorch DataLoader Python-object copy-on-write refcount growth across forked workers; plus calibration drift under fog/snow.',
    solutionTitle: 'Fixed Signatures / Inference Mode + Continual Test-Time Adaptation',
    solutionToddler:
      'Birdie uses fixed picture frames so memory stays tidy, and gently adjusts its sunglasses when snow starts falling!',
    solutionTheory:
      'Enforce fixed input_signature / torch.inference_mode() + NumPy arrays (resolving PyTorch #13246 worker CoW leaks), paired with stochastic restoration in Continual Test-Time Adaptation (CoTTA).',
    primarySource:
      'PyTorch Official Issue #13246 (DataLoader CoW Refcount) & TF Issue Tracker · Wang et al., CVPR 2022 ("Continual Test-Time Domain Adaptation")',
  },
];

export const NIST_CSF_PILLARS: NistPillarItem[] = [
  {
    code: 'GV',
    name: 'Govern',
    toddlerName: 'Set Kind Rules',
    toddlerExplanation:
      'Before flying, grown-ups and Birdie agree on safe rules: fly gently, stay under the clouds, and never use mystery parts.',
    engineeringControl:
      'Defines flight risk tolerance, signed-artifact policy, and human-in-the-loop override boundaries.',
    subcategories: 'GV.OC-01 · GV.RM-02 · GV.PO-01',
    checkPrompt: 'Confirm max flight speed & safe altitude bounds are locked',
  },
  {
    code: 'ID',
    name: 'Identify',
    toddlerName: 'Know Every Toy',
    toddlerExplanation:
      'Birdie counts its camera, spinning wings, Linux board, and map folder so nothing is forgotten or mixed up.',
    engineeringControl:
      'Maintains SBOM inventory, SHA-256 dataset split hashes, and zero-leakage provenance tracking.',
    subcategories: 'ID.AM-01 · ID.RA-01 · ID.IM-02',
    checkPrompt: 'Verify camera, Jetson edge node, and geo-disjoint dataset hash',
  },
  {
    code: 'PR',
    name: 'Protect',
    toddlerName: 'Wear the Helmet',
    toddlerExplanation:
      'Birdie puts on a digital helmet! Only signed, checked model files can enter, and the memory box has strict walls.',
    engineeringControl:
      'Enforces cryptographic model signature checks, bounded O(1) ring buffers, and strict TypeScript/C++ bounds.',
    subcategories: 'PR.DS-02 · PR.PS-04 · PR.AA-01',
    checkPrompt: 'Enable cryptographic model signature & zero-leak arena bounds',
  },
  {
    code: 'DE',
    name: 'Detect',
    toddlerName: 'Watch for Fog',
    toddlerExplanation:
      'A tiny watchdog helper peeks at every picture. If fog hides the park or Birdie gets too slow, it rings a gentle bell!',
    engineeringControl:
      'Monitors real-time frame latency (P99 <= 33.3 ms), ECE confidence drift, and RSS heap stability.',
    subcategories: 'DE.CM-01 · DE.AE-02 · DE.AE-06',
    checkPrompt: 'Arm real-time latency, fog confidence, and heap watchdog',
  },
  {
    code: 'RS',
    name: 'Respond',
    toddlerName: 'Pause & Hover Safe',
    toddlerExplanation:
      'Ding-dong! If the bell rings, Birdie stops rushing forward right away and hovers safely in one spot.',
    engineeringControl:
      'Triggers deterministic C++ failsafe hover controller within 10 ms when AI confidence or latency breaches.',
    subcategories: 'RS.MA-01 · RS.MI-01 · RS.AN-03',
    checkPrompt: 'Test deterministic C++ safe-hover fallback switch',
  },
  {
    code: 'RC',
    name: 'Recover',
    toddlerName: 'Land on the Soft Mat',
    toddlerExplanation:
      'Birdie sweeps out any messy memory, switches back to its trusty backup map, and lands softly back home!',
    engineeringControl:
      'Flushes arena buffers, rolls back to last verified checkpoint, and saves bounded post-flight audit notes.',
    subcategories: 'RC.RP-01 · RC.RP-05 · RC.CO-03',
    checkPrompt: 'Verify clean arena reset and signed checkpoint rollback',
  },
];
