// AAPCS64; column-major C = A*B. The three arrays must not overlap.
// Only caller-saved registers are used; NEON is mandatory on Android arm64.
.text
.p2align 2
.global ag_mat4_mul_arm64
.type ag_mat4_mul_arm64, %function
ag_mat4_mul_arm64:
    ld1 {v0.4s, v1.4s, v2.4s, v3.4s}, [x1]
    mov w3, #4
1:
    ldr q4, [x2], #16
    fmul v5.4s, v0.4s, v4.s[0]
    fmla v5.4s, v1.4s, v4.s[1]
    fmla v5.4s, v2.4s, v4.s[2]
    fmla v5.4s, v3.4s, v4.s[3]
    str q5, [x0], #16
    subs w3, w3, #1
    b.ne 1b
    ret
.size ag_mat4_mul_arm64, .-ag_mat4_mul_arm64
.section .note.GNU-stack,"",%progbits
