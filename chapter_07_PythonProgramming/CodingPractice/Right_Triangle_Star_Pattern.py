import sys
print("Enter the number of rows for the right triangle star pattern:")
n = int(sys.stdin.readline())
# Write your solution here
for i in range(1, n+1):
    for j in range(1, i+1):
        print("*", end="")
    print()
