#!/bin/bash
set -e

# Configuration
NAMESPACE="${NAMESPACE:-grazie-counsil}"
RELEASE_NAME="${RELEASE_NAME:-grazie-council}"
CHART_DIR="$(dirname "$0")/../k8s/grazie-council"
VALUES_FILE="${VALUES_FILE:-values-lab.yaml}"

echo "=== Grazie Council Deployment ==="
echo "Namespace: $NAMESPACE"
echo "Release: $RELEASE_NAME"
echo "Values: $VALUES_FILE"
echo ""

# Check prerequisites
echo "Checking prerequisites..."
command -v helm >/dev/null 2>&1 || { echo "Error: helm is required but not installed."; exit 1; }
command -v kubectl >/dev/null 2>&1 || { echo "Error: kubectl is required but not installed."; exit 1; }

# Verify cluster connection
if ! kubectl cluster-info >/dev/null 2>&1; then
    echo "Error: Cannot connect to Kubernetes cluster. Please ensure kubectl is configured."
    exit 1
fi

echo "Connected to cluster: $(kubectl config current-context)"
echo ""

# Create namespace if it doesn't exist
echo "Creating namespace $NAMESPACE if needed..."
kubectl create namespace "$NAMESPACE" --dry-run=client -o yaml | kubectl apply -f -
kubectl label namespace "$NAMESPACE" environment=lab app=grazie-council --overwrite

# Lint the chart
echo "Validating Helm chart..."
helm lint "$CHART_DIR" -f "$CHART_DIR/$VALUES_FILE"

# Deploy or upgrade
echo ""
echo "Deploying $RELEASE_NAME to $NAMESPACE..."
if helm status "$RELEASE_NAME" -n "$NAMESPACE" >/dev/null 2>&1; then
    echo "Upgrading existing release..."
    helm upgrade "$RELEASE_NAME" "$CHART_DIR" \
        -f "$CHART_DIR/$VALUES_FILE" \
        -n "$NAMESPACE" \
        --wait \
        --timeout 5m
else
    echo "Installing new release..."
    helm install "$RELEASE_NAME" "$CHART_DIR" \
        -f "$CHART_DIR/$VALUES_FILE" \
        -n "$NAMESPACE" \
        --wait \
        --timeout 5m
fi

# Verify deployment
echo ""
echo "Verifying deployment..."
kubectl rollout status deployment/"$RELEASE_NAME-grazie-council" -n "$NAMESPACE" --timeout=120s

# Show status
echo ""
echo "=== Deployment Status ==="
echo ""
echo "Pods:"
kubectl get pods -l app.kubernetes.io/name=grazie-council -n "$NAMESPACE"
echo ""
echo "Services:"
kubectl get svc -l app.kubernetes.io/name=grazie-council -n "$NAMESPACE"
echo ""
echo "Ingress:"
kubectl get ingress -l app.kubernetes.io/name=grazie-council -n "$NAMESPACE"

echo ""
echo "=== Deployment Complete ==="
echo "Access the application at: https://grazie-council.labs.jb.gg"
