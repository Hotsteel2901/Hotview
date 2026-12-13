//! Microbenchmark: same exact source can be copied into the baseline.
use hotview_core::{RgbaFrame, scale_to_fit, thumbnail_file};
use std::{hint::black_box, path::Path, time::Instant};

fn main() {
    let args: Vec<_> = std::env::args().collect();
    let (w, h) = (4000, 3000);
    let mut data = vec![255; w * h * 4];
    for (i, p) in data.as_chunks_mut::<4>().0.iter_mut().enumerate() {
        p[0] = (i % 253) as u8;
        p[1] = (i / 19 % 253) as u8;
        p[2] = (i / 67 % 253) as u8;
    }
    let source = RgbaFrame::new(w as u32, h as u32, data, None);
    if args.len() > 1 {
        for arg in &args[1..] {
            let path = Path::new(arg);
            measure(
                &format!("thumbnail:{}", path.file_name().unwrap().to_string_lossy()),
                6,
                || {
                    let result = thumbnail_file(path, 420).unwrap();
                    black_box(result.data[0]);
                },
            );
        }
    } else {
        measure("RGBA 4000×3000 → 1024", 12, || {
            let frame = scale_to_fit(black_box(source.clone()), 1024);
            assert_eq!(frame.dimensions(), (1024, 768));
            black_box(frame.data[0]);
        });
    }
}

fn measure(label: &str, n: usize, mut run: impl FnMut()) {
    let time = || Instant::now();
    let mut samples = Vec::with_capacity(n);
    for _ in 0..n {
        let start = time();
        run();
        samples.push(start.elapsed().as_secs_f64() * 1000.);
    }
    let first = samples[0];
    samples.sort_by(f64::total_cmp);
    let p95 = samples[((n * 95).div_ceil(100) - 1).min(n - 1)];
    println!(
        "{label}: n={n} first={first:.2} ms p50={:.2} ms p95={p95:.2} ms",
        samples[n / 2]
    );
}
