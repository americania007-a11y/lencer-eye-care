package com.lencer.eyecare.model;

import jakarta.persistence.Embeddable;

@Embeddable
public class OrderItem {
    private String productName;
    private int quantity;

    public OrderItem() {}
    public OrderItem(String productName, int quantity) {
        this.productName = productName;
        this.quantity = quantity;
    }
    public String getProductName() { return productName; }
    public void setProductName(String v) { productName = v; }
    public int getQuantity() { return quantity; }
    public void setQuantity(int v) { quantity = v; }
}
